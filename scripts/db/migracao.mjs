#!/usr/bin/env node
/**
 * migracao -- aplicacao de migration em producao, com aprovacao.
 *
 * Regras que este arquivo garante (todas medidas, nenhuma presumida):
 *   1. NUNCA descobre arquivo sozinho. Quem aplica diz `--arquivo <nome>.sql`.
 *      Nome fora de `supabase/migrations/` ou fora do padrao `^\d{14}_` e recusado.
 *   2. O `sha256` do arquivo e calculado e impresso antes de qualquer escrita.
 *      Na `main` o valor vai no corpo do registro (`--sha256`), entao o que roda
 *      e exatamente o que foi aprovado.
 *   3. A recusa e dura: sem `volta.sql` em `supabase/voltas/<versao>_<nome>/`
 *      nada e aplicado (o desfazer nasce junto com a ida).
 *   4. Dois modos e nada mais: `--conferir` (so le) e `--aplicar` (escreve).
 *      Sem modo, sai 1 e nao faz nada.
 *   5. `--aplicar` so funciona pelo workflow oficial disparado na `main`
 *      (`GITHUB_WORKFLOW_REF` terminando em `/migrations-producao.yml@refs/heads/main`).
 *      Rodado no computador de alguem, `--aplicar` recusa.
 *   6. A pendencia e medida pelo objeto no banco (`pg_proc`, `pg_class`,
 *      `information_schema`, `pg_policies`, `pg_trigger`), nunca pelo ledger
 *      `supabase_migrations.schema_migrations`, que carimba segundo diferente.
 *
 * Variaveis de ambiente:
 *   SUPABASE_ACCESS_TOKEN   token pessoal (so no secret do GitHub)
 *   SUPABASE_PROJECT_REF    conferido contra `project_id` de supabase/config.toml
 *
 * Uso:
 *   node scripts/db/migracao.mjs --arquivo supabase/migrations/20260101_x.sql --conferir
 *   node scripts/db/migracao.mjs --arquivo supabase/migrations/20260101_x.sql --aplicar --sha256 <hex>
 *
 * Saida: 0 = esperado (conferiu limpo ou aplicou e mediu), 1 = recusou ou falhou.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..', '..');
const DIR_MIGRATIONS = 'supabase/migrations';
const DIR_VOLTAS = 'supabase/voltas';
const NOME_MIGRATION = /^(\d{14})_([A-Za-z0-9._-]+)\.sql$/;
const FLUXO_OFICIAL = '/.github/workflows/migrations-producao.yml@refs/heads/main';
const API_PADRAO = 'https://api.supabase.com';

function argumento(nome, padrao = null) {
  const i = process.argv.indexOf(`--${nome}`);
  return i === -1 ? padrao : process.argv[i + 1] ?? padrao;
}
const temFlag = (nome) => process.argv.includes(`--${nome}`);

function morrer(...linhas) {
  for (const l of linhas) console.error(l);
  process.exit(1);
}

function sha256DoArquivo(abs) {
  return crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
}

/** `project_id` do config.toml do proprio repo: o lote nao vai para o projeto errado. */
function projectIdDoConfig() {
  const p = path.join(RAIZ, 'supabase/config.toml');
  const m = fs.readFileSync(p, 'utf8').match(/^\s*project_id\s*=\s*"([^"]+)"/m);
  return m ? m[1] : null;
}

/**
 * Descobre os objetos que a migration cria (funcao, tabela, view, coluna,
 * policy, trigger) e devolve o SQL que pergunta ao banco se cada um existe.
 * Mesma extracao do `falta_no_banco.py` do coordenador, para os dois medirem igual.
 */
function objetosDa(sql) {
  const semComentario = sql
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ');
  const alvos = [];
  const vistos = new Set();
  const add = (tipo, nome, extra = '') => {
    const chave = `${tipo}|${nome}|${extra}`;
    if (!nome || vistos.has(chave)) return;
    vistos.add(chave);
    alvos.push({ tipo, nome, extra });
  };

  for (const m of semComentario.matchAll(/\bCREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+([a-zA-Z_][\w.]*)\s*\(/gi)) {
    add('funcao', m[1].replace(/^public\./i, ''));
  }
  for (const m of semComentario.matchAll(/\bCREATE\s+(?:UNLOGGED\s+)?TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][\w.]*)/gi)) {
    add('tabela', m[1].replace(/^public\./i, ''));
  }
  for (const m of semComentario.matchAll(/\bCREATE\s+(?:OR\s+REPLACE\s+)?(?:MATERIALIZED\s+)?VIEW\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][\w.]*)/gi)) {
    add('visao', m[1].replace(/^public\./i, ''));
  }
  for (const m of semComentario.matchAll(/\bALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?([a-zA-Z_][\w.]*)\s+ADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_]\w*)/gi)) {
    add('coluna', m[1].replace(/^public\./i, ''), m[2]);
  }
  for (const m of semComentario.matchAll(/\bCREATE\s+POLICY\s+(?:"([^"]+)"|([a-zA-Z_]\w*))\s+ON\s+([a-zA-Z_][\w.]*)/gi)) {
    add('policy', m[1] || m[2], m[3].replace(/^public\./i, ''));
  }
  for (const m of semComentario.matchAll(/\bCREATE\s+(?:OR\s+REPLACE\s+)?TRIGGER\s+([a-zA-Z_]\w*)\s+[\s\S]{0,400}?\bON\s+([a-zA-Z_][\w.]*)/gi)) {
    add('gatilho', m[1], m[2].replace(/^public\./i, ''));
  }
  return alvos;
}

/** Uma consulta so, que devolve `existe|nao` por objeto. */
function sqlDaPendencia(alvos) {
  const q = (texto) => `'${texto.replace(/'/g, "''")}'`;
  const partes = alvos.map(({ tipo, nome, extra }, i) => {
    const n = q(nome);
    const e = q(extra);
    const t = q(tipo);
    if (tipo === 'funcao') {
      return `SELECT ${i} AS ordem, ${t} AS tipo, ${n} AS nome, ${e} AS extra,
        (EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace ns ON ns.oid = p.pronamespace
          WHERE ns.nspname = 'public' AND p.proname = ${n})) AS existe`;
    }
    if (tipo === 'tabela' || tipo === 'visao') {
      const rel = tipo === 'tabela' ? `'r','p','f'` : `'v','m'`;
      return `SELECT ${i} AS ordem, ${t} AS tipo, ${n} AS nome, ${e} AS extra,
        (EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace ns ON ns.oid = c.relnamespace
          WHERE ns.nspname = 'public' AND c.relname = ${n} AND c.relkind IN (${rel}))) AS existe`;
    }
    if (tipo === 'coluna') {
      return `SELECT ${i} AS ordem, ${t} AS tipo, ${n} AS nome, ${e} AS extra,
        (EXISTS (SELECT 1 FROM information_schema.columns
          WHERE table_schema = 'public' AND table_name = ${n} AND column_name = ${e})) AS existe`;
    }
    if (tipo === 'policy') {
      return `SELECT ${i} AS ordem, ${t} AS tipo, ${n} AS nome, ${e} AS extra,
        (EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public'
          AND policyname = ${n} AND tablename = ${e})) AS existe`;
    }
    return `SELECT ${i} AS ordem, ${t} AS tipo, ${n} AS nome, ${e} AS extra,
      (EXISTS (SELECT 1 FROM pg_trigger g JOIN pg_class c ON c.oid = g.tgrelid
        JOIN pg_namespace ns ON ns.oid = c.relnamespace
        WHERE ns.nspname = 'public' AND g.tgname = ${n} AND c.relname = ${e})) AS existe`;
  });
  return partes.join('\nUNION ALL\n') + '\nORDER BY 1;';
}

async function consultar(sql) {
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  const ref = process.env.SUPABASE_PROJECT_REF;
  const base = process.env.SUPABASE_API_URL || API_PADRAO;
  if (!token) morrer('migracao: SUPABASE_ACCESS_TOKEN ausente -- sem token nada e lido nem escrito.');
  if (!ref) morrer('migracao: SUPABASE_PROJECT_REF ausente.');
  const esperado = projectIdDoConfig();
  if (esperado && ref !== esperado) {
    morrer(
      `migracao: projeto recusado -- SUPABASE_PROJECT_REF=${ref} mas supabase/config.toml diz ${esperado}.`,
      'Cada lote vai para o projeto do proprio repositorio; nada foi tocado.',
    );
  }
  const resposta = await fetch(`${base}/v1/projects/${ref}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: sql }),
  });
  const texto = await resposta.text();
  if (!resposta.ok) {
    morrer(`migracao: a API respondeu ${resposta.status}`, texto.slice(0, 1500));
  }
  try {
    return JSON.parse(texto);
  } catch {
    morrer('migracao: resposta da API nao e JSON', texto.slice(0, 1500));
  }
}

function main() {
  const arquivo = argumento('arquivo');
  const conferir = temFlag('conferir');
  const aplicar = temFlag('aplicar');

  if (!arquivo) morrer('migracao: falta --arquivo supabase/migrations/<nome>.sql. Este script nunca escolhe arquivo sozinho.');
  if (conferir === aplicar) morrer('migracao: escolha exatamente um modo: --conferir (so le) ou --aplicar (escreve).');

  const nome = path.basename(arquivo);
  const m = NOME_MIGRATION.exec(nome);
  if (!m) morrer(`migracao: nome recusado -- "${nome}" fora do padrao <14 digitos>_<slug>.sql.`);
  const versao = m[1];
  const slug = m[2];

  const abs = path.isAbsolute(arquivo) ? arquivo : path.join(RAIZ, arquivo);
  const relativo = path.relative(RAIZ, abs).split(path.sep).join('/');
  const canonico = `${DIR_MIGRATIONS}/${nome}`;
  if (relativo !== canonico) {
    morrer(`migracao: caminho recusado -- esperado ${canonico}, veio ${relativo}.`);
  }
  if (!fs.existsSync(abs)) morrer(`migracao: arquivo nao existe -- ${relativo}`);

  const corpo = fs.readFileSync(abs, 'utf8');
  const semRuido = corpo.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/--[^\n]*/g, ' ').trim().replace(/;+$/, '').trim();
  if (!semRuido || /^select\s+1$/i.test(semRuido)) morrer('migracao: corpo vazio ou so "select 1" -- nada a aplicar.');

  const voltaAbs = path.join(RAIZ, DIR_VOLTAS, `${versao}_${slug}`, 'volta.sql');
  if (!fs.existsSync(voltaAbs)) {
    morrer(
      `migracao: recusado -- falta o desfazer em ${DIR_VOLTAS}/${versao}_${slug}/volta.sql.`,
      'O desfazer nasce junto com a ida: sem ele a migration nao entra.',
    );
  }
  const volta = fs.readFileSync(voltaAbs, 'utf8');
  const voltaSemRuido = volta.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/--[^\n]*/g, ' ').trim().replace(/;+$/, '').trim();
  if (!voltaSemRuido) morrer(`migracao: recusado -- ${DIR_VOLTAS}/${versao}_${slug}/volta.sql esta vazio.`);

  const sha = sha256DoArquivo(abs);
  const shaVolta = sha256DoArquivo(voltaAbs);
  const alvos = objetosDa(corpo);

  console.log(`migracao: modo ${aplicar ? 'APLICAR' : 'CONFERIR'}`);
  console.log(`migracao: arquivo   ${relativo}`);
  console.log(`migracao: sha256    ${sha}`);
  console.log(`migracao: desfazer  ${DIR_VOLTAS}/${versao}_${slug}/volta.sql (sha256 ${shaVolta})`);
  console.log(`migracao: objetos   ${alvos.length}`);

  if (aplicar) {
    const fluxo = process.env.GITHUB_WORKFLOW_REF || '';
    const noFluxoOficial = process.env.GITHUB_ACTIONS === 'true' && fluxo.endsWith(FLUXO_OFICIAL);
    if (!noFluxoOficial) {
      morrer(
        'migracao: --aplicar recusado fora do fluxo oficial.',
        `Esperado GITHUB_ACTIONS=true e GITHUB_WORKFLOW_REF terminando em ${FLUXO_OFICIAL}.`,
        `Recebido GITHUB_ACTIONS=${process.env.GITHUB_ACTIONS || '(vazio)'} GITHUB_WORKFLOW_REF=${fluxo || '(vazio)'}.`,
        'Na sua maquina use --conferir; quem grava e o workflow aprovado na main.',
      );
    }
    const esperado = argumento('sha256');
    if (!esperado) {
      morrer('migracao: --aplicar exige --sha256 <hex> -- o valor aprovado vem no corpo do registro.');
    }
    if (esperado.toLowerCase() !== sha) {
      morrer(`migracao: sha256 divergente -- aprovado ${esperado}, arquivo ${sha}. Nada foi aplicado.`);
    }
  }

  return (async () => {
    if (alvos.length > 0) {
      const antes = await consultar(sqlDaPendencia(alvos));
      const existentes = antes.filter((r) => r.existe === true);
      console.log(`migracao: ja no banco  ${existentes.length} de ${alvos.length} objeto(s)`);
      for (const r of existentes.slice(0, 20)) {
        console.log(`  + ${r.tipo} ${r.nome}${r.extra ? ` (${r.extra})` : ''}`);
      }
      if (existentes.length === alvos.length) {
        console.log('migracao: nada a fazer -- todos os objetos ja existem no banco.');
        return 0;
      }
    } else {
      console.log('migracao: aviso -- nenhum objeto reconhecido no texto; a aplicacao segue as cegas. Reveja.');
    }

    if (!aplicar) {
      console.log('migracao: CONFERIDO, nada foi escrito. Para aplicar, use o workflow na main com aprovacao.');
      return 0;
    }

    const resultado = await consultar(corpo);
    console.log('migracao: aplicada; a API nao devolveu erro.');
    if (Array.isArray(resultado) && resultado.length) {
      console.log(JSON.stringify(resultado).slice(0, 800));
    }

    if (alvos.length > 0) {
      const depois = await consultar(sqlDaPendencia(alvos));
      const faltando = depois.filter((r) => r.existe !== true);
      if (faltando.length) {
        for (const r of faltando) console.error(`  - FALTA ${r.tipo} ${r.nome}${r.extra ? ` (${r.extra})` : ''}`);
        morrer(`migracao: aplicada, mas ${faltando.length} objeto(s) nao apareceram -- nao e "pronto".`);
      }
      console.log(`migracao: medido no banco -- ${alvos.length} de ${alvos.length} objeto(s) existem.`);
    }
    return 0;
  })();
}

main().then((codigo) => process.exit(codigo)).catch((erro) => {
  console.error('migracao: erro inesperado'); console.error(erro); process.exit(1);
});
