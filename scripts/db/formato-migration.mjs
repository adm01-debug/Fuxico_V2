// =============================================================================
// Formato da migration -- a mesma regra para os dois programas do fluxo.
// Arquivo: scripts/db/formato-migration.mjs
//
// Recebe o texto que o operador digita no campo `arquivo` do workflow
// (sem pasta e sem .sql, so o nome, ou o caminho completo) e devolve o alvo
// canonico: versao, nome e `supabase/migrations/<versao>_<slug>.sql`.
// Recusa qualquer coisa fora da pasta oficial, com `..`, fora do padrao do nome
// ou arquivo que nao existe.
// =============================================================================

import { existsSync } from 'node:fs';
import path from 'node:path';

export const RAIZ = path.resolve(import.meta.dirname, '..', '..');
export const DIR_MIGRATIONS = 'supabase/migrations';
export const NOME_MIGRATION = /^(\d{14})_([A-Za-z0-9._-]+)\.sql$/;

/**
 * Devolve `{versao, slug, nome, relativo, abs}` ou `{erro}` (nunca lanca).
 * Formatos aceitos: `<versao>_<slug>`, `<versao>_<slug>.sql`,
 * `supabase/migrations/<versao>_<slug>.sql`.
 */
export function normalizarMigration(entrada, raiz = RAIZ) {
  const alvo = String(entrada ?? '').trim().replace(/\\/g, '/');
  if (!alvo) return { erro: 'falta --arquivo <versao>_<slug>.' };
  if (alvo.includes('..') || alvo.startsWith('/') || /^[a-z]:/i.test(alvo)) {
    return { erro: `caminho recusado -- "${entrada}" sai da pasta do projeto.` };
  }
  const nome = path.posix.basename(alvo);
  if (alvo.includes('/')) {
    const pasta = path.posix.dirname(alvo);
    const sufixo = alvo.endsWith('.sql') ? '.sql' : '';
    if (pasta !== DIR_MIGRATIONS || !NOME_MIGRATION.test(nome) || !alvo.endsWith(sufixo) || !alvo.endsWith('.sql')) {
      return {
        erro: `caminho recusado -- "${entrada}": so ${DIR_MIGRATIONS}/<versao>_<slug>.sql ou o nome <versao>_<slug> (sem pasta e sem .sql).`,
      };
    }
  }
  const comExtensao = NOME_MIGRATION.test(nome) ? nome : `${nome}.sql`;
  const m = NOME_MIGRATION.exec(comExtensao);
  if (!m) {
    return { erro: `nome recusado -- "${entrada}" fora do padrao <14 digitos>_<slug>.` };
  }
  const relativo = `${DIR_MIGRATIONS}/${comExtensao}`;
  const abs = path.join(raiz, DIR_MIGRATIONS, comExtensao);
  if (!existsSync(abs)) return { erro: `arquivo nao existe -- ${relativo}` };
  return { versao: m[1], slug: m[2], nome: comExtensao.replace(/\.sql$/, ''), relativo, abs };
}

/** SQL sem comentarios, para procurar objetos. */
export function semComentario(sql) {
  return sql.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/--[^\n]*/g, ' ');
}

function corpoDa(sql) {
  // Tira o que e texto de funcao/DO: quem executa DDL ali e dinamico e nao pode ser medido estaticamente.
  return semComentario(sql)
    .replace(/\$([A-Za-z_]*)\$[\s\S]*?\$\1\$/g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''");
}

/**
 * Objetos que a migration cria ou altera, com o extra que identifica cada um:
 * funcao, tabela, visao, coluna (tabela+campo), policy (nome+tabela),
 * gatilho (nome+tabela) e trava/constraint (tabela+nome).
 * Mesma lista para os dois programas: o que conta como "existe" nunca diverge.
 */
export function objetosDa(sql) {
  const limpo = semComentario(sql);
  const corpo = corpoDa(sql);
  const alvos = [];
  const vistos = new Set();
  const add = (tipo, nome, extra = '') => {
    const chave = `${tipo}|${nome}|${extra}`;
    if (!nome || vistos.has(chave)) return;
    vistos.add(chave);
    alvos.push({ tipo, nome, extra });
  };
  const semPublic = (n) => n.replace(/^public\./i, '').replace(/"/g, '');

  for (const m of limpo.matchAll(/\bCREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+([a-zA-Z_"][\w."]*)\s*\(/gi)) {
    add('funcao', semPublic(m[1]));
  }
  for (const m of limpo.matchAll(/\bCREATE\s+(?:UNLOGGED\s+)?TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_"][\w."]*)/gi)) {
    add('tabela', semPublic(m[1]));
  }
  for (const m of limpo.matchAll(/\bCREATE\s+(?:OR\s+REPLACE\s+)?(?:MATERIALIZED\s+)?VIEW\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_"][\w."]*)/gi)) {
    add('visao', semPublic(m[1]));
  }
  for (const m of limpo.matchAll(/\bCREATE\s+POLICY\s+(?:"([^"]+)"|([a-zA-Z_]\w*))\s+ON\s+([a-zA-Z_"][\w."]*)/gi)) {
    add('policy', m[1] || m[2], semPublic(m[3]));
  }
  for (const m of limpo.matchAll(/\bCREATE\s+(?:OR\s+REPLACE\s+)?TRIGGER\s+([a-zA-Z_]\w*)\s+[\s\S]{0,400}?\bON\s+([a-zA-Z_"][\w."]*)/gi)) {
    add('gatilho', m[1], semPublic(m[2]));
  }
  for (const m of limpo.matchAll(/\bCREATE\s+(?:OR\s+REPLACE\s+)?(?:CONSTRAINT\s+)?TRIGGER\s+([a-zA-Z_]\w*)\s+[\s\S]{0,400}?\bON\s+([a-zA-Z_"][\w."]*)/gi)) {
    add('gatilho', m[1], semPublic(m[2]));
  }

  // ALTER TABLE [IF EXISTS] [ONLY] tabela <acoes>; -- cada acao ADD COLUMN / ADD CONSTRAINT, inclusive varias no mesmo ALTER.
  for (const m of corpo.matchAll(/\bALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?([a-zA-Z_"][\w."]*)\s+([\s\S]*?);/gi)) {
    const tabela = semPublic(m[1]);
    const acoes = m[2];
    for (const c of acoes.matchAll(/\bADD\s+(?:COLUMN\s+)?(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_]\w*)\b/gi)) {
      // `ADD <x>` pode ser COLUMN (campo) ou CONSTRAINT (trava): as duas palavras sao reconhecidas pelo nome.
      const palavra = c[0].toUpperCase();
      if (/\bADD\s+COLUMN\b/.test(palavra) || /\bADD\s+IF\s+NOT\s+EXISTS\b/.test(palavra)) {
        add('coluna', tabela, c[1]);
      }
    }
    for (const c of acoes.matchAll(/\bADD\s+CONSTRAINT\s+(?:IF\s+NOT\s+EXISTS\s+)?"?([a-zA-Z_]\w*)"?/gi)) {
      add('constraint', c[1], tabela);
    }
  }
  return alvos;
}

/**
 * Uma consulta so que devolve `existe` por objeto. O `extra` identifica o alvo
 * dentro da tabela/policy/gatilho/policy/constraint.
 */
export function sqlDeExiste(alvos) {
  const q = (texto) => `'${String(texto).replace(/'/g, "''")}'`;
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
    if (tipo === 'constraint') {
      return `SELECT ${i} AS ordem, ${t} AS tipo, ${n} AS nome, ${e} AS extra,
        (EXISTS (SELECT 1 FROM pg_constraint con JOIN pg_class c ON c.oid = con.conrelid
          JOIN pg_namespace ns ON ns.oid = c.relnamespace
          WHERE ns.nspname = 'public' AND c.relname = ${e} AND con.conname = ${n})) AS existe`;
    }
    return `SELECT ${i} AS ordem, ${t} AS tipo, ${n} AS nome, ${e} AS extra,
      (EXISTS (SELECT 1 FROM pg_trigger g JOIN pg_class c ON c.oid = g.tgrelid
        JOIN pg_namespace ns ON ns.oid = c.relnamespace
        WHERE ns.nspname = 'public' AND g.tgname = ${n} AND c.relname = ${e})) AS existe`;
  });
  return partes.join('\nUNION ALL\n') + '\nORDER BY 1;';
}
