#!/usr/bin/env node
// =============================================================================
// FUXICO - Reconcilia o que esta no repositorio com o que existe no banco
// Arquivo: scripts/db/conferir-reconciliacao.mjs
//
// Regra desta ferramenta: ela SO RELATA. Nunca aplica migration, nunca
// repara ledger, nunca escreve no banco. Le o Supabase com a API de query
// (SELECT) e imprime o que esta alinhado e o que esta fora.
//
// Uso:
//   node scripts/db/conferir-reconciliacao.mjs               (todas as migrations)
//   node scripts/db/conferir-reconciliacao.mjs --arquivo 20261231120000_porta_indicadores_360_fuxico
//
// Variaveis de ambiente:
//   SUPABASE_ACCESS_TOKEN  (obrigatoria) token pessoal sbp_...
//   SUPABASE_PROJECT_REF   (opcional, padrao do supabase/config.toml)
// =============================================================================

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { NOME_MIGRATION, normalizarMigration, objetosDa, sqlDeExiste } from './formato-migration.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..', '..');
const DIR_MIGRATIONS = 'supabase/migrations';
const DIR_VOLTAS = 'supabase/voltas';
const API_PADRAO = 'https://api.supabase.com';

function argumento(nome, padrao) {
  const i = process.argv.indexOf(nome);
  if (i === -1) return padrao;
  return process.argv[i + 1];
}

function morrer(...linhas) {
  for (const l of linhas) console.error(l);
  process.exit(1);
}

function sha256DoArquivo(abs) {
  return createHash('sha256').update(readFileSync(abs)).digest('hex');
}

function projectRefDoConfig() {
  const arq = path.join(RAIZ, 'supabase/config.toml');
  if (!existsSync(arq)) return null;
  const m = readFileSync(arq, 'utf8').match(/^\s*project_id\s*=\s*"([^"]+)"/m);
  return m ? m[1] : null;
}

function migrationsDoDisco() {
  const dir = path.join(RAIZ, DIR_MIGRATIONS);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => NOME_MIGRATION.test(n))
    .sort()
    .map((n) => {
      const abs = path.join(dir, n);
      const m = n.match(NOME_MIGRATION);
      const volta = path.join(RAIZ, DIR_VOLTAS, m[1] + '_' + m[2], 'volta.sql');
      return {
        nome: n.replace(/\.sql$/, ''),
        versao: m[1],
        slug: m[2],
        sha256: sha256DoArquivo(abs),
        temVolta: existsSync(volta) && readFileSync(volta, 'utf8').trim().length > 0,
      };
    });
}

async function consultar(sql) {
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  if (!token) morrer('SUPABASE_ACCESS_TOKEN ausente.', 'Exporte o token pessoal (sbp_...) antes de rodar.');
  const ref = process.env.SUPABASE_PROJECT_REF || projectRefDoConfig();
  if (!ref) morrer('SUPABASE_PROJECT_REF ausente e supabase/config.toml sem project_id.');
  const config = projectRefDoConfig();
  if (config && ref !== config) {
    morrer('project ref divergente -- o ambiente pedido nao e o do supabase/config.toml.');
  }
  const base = process.env.SUPABASE_API_URL || API_PADRAO;
  const r = await fetch(`${base}/v1/projects/${ref}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: sql, read_only: true }),
  });
  const texto = await r.text();
  if (!r.ok) morrer(`consulta recusada (HTTP ${r.status})`, texto.slice(0, 800));
  try {
    return JSON.parse(texto);
  } catch {
    morrer('resposta nao e JSON.', texto.slice(0, 800));
  }
}

async function main() {
  const alvo = argumento('--arquivo', null);
  let lista = migrationsDoDisco();
  if (alvo) {
    const normal = normalizarMigration(alvo);
    if (normal.erro) morrer(`reconciliar: ${normal.erro}`);
    const nome = normal.nome.replace(/\.sql$/, '');
    lista = lista.filter((m) => m.nome === nome);
    if (lista.length === 0) morrer(`migration nao encontrada -- ${alvo}`);
  }

  console.log(`modo        RECONCILIAR (so leitura, nada e escrito)`);
  console.log(`migrations  ${lista.length}`);
  console.log('');

  let alinhadas = 0;
  let parciais = 0;
  let ausentes = 0;
  let naoMedidas = 0;
  let semVolta = 0;

  for (const m of lista) {
    const abs = path.join(RAIZ, DIR_MIGRATIONS, m.nome + '.sql');
    const objetos = objetosDa(readFileSync(abs, 'utf8'));
    if (!m.temVolta) semVolta += 1;

    if (objetos.length === 0) {
      console.log(`${m.nome}`);
      console.log(`  NAO MEDIDO -- nenhum objeto reconhecido no texto (CREATE/ALTER TABLE ADD COLUMN/ADD CONSTRAINT)`);
      naoMedidas += 1;
      continue;
    }

    const linhas = await consultar(sqlDeExiste(objetos));
    const existentes = linhas.filter((l) => l.existe === true || l.existe === 'true').length;
    const total = objetos.length;

    let veredito;
    if (existentes === total) {
      veredito = 'ALINHADA';
      alinhadas += 1;
    } else if (existentes === 0) {
      veredito = 'AUSENTE';
      ausentes += 1;
    } else {
      veredito = 'PARCIAL';
      parciais += 1;
    }
    console.log(`${m.nome}`);
    console.log(`  ${veredito} -- ${existentes} de ${total} objetos no banco  sha256 ${m.sha256.slice(0, 12)}`);
    if (veredito !== 'ALINHADA') {
      for (const o of objetos) {
        const l = linhas.find((x) => x.tipo === o.tipo && x.nome === o.nome && (x.extra ?? o.extra) === o.extra);
        const ok = l && (l.existe === true || l.existe === 'true');
        if (!ok) console.log(`    falta  ${o.tipo}  ${o.nome}${o.extra ? ` (${o.extra})` : ''}`);
      }
    }
  }

  console.log('');
  console.log(`RESUMO: alinhadas ${alinhadas} | parciais ${parciais} | ausentes ${ausentes} | nao medidas ${naoMedidas}`);
  console.log(`desfazer (volta.sql) ausente em ${semVolta} migration(s)`);
  console.log('NADA FOI ESCRITO. Esta ferramenta nunca aplica nem repara o ledger.');
}

main().catch((e) => {
  console.error('falha:', e && e.message ? e.message : e);
  process.exit(1);
});
