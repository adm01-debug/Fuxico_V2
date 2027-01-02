import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- modulo .mjs do fluxo de migration, sem tipos
import { objetosDa } from '../../../scripts/db/formato-migration.mjs';

// E660: dado de teste nunca entra na producao.
describe('scripts de dado de teste', () => {
  it('seed-via-mcp.py recusa antes de qualquer chamada de rede', () => {
    // a rede fica bloqueada: sem a trava o teste falha sem gravar em lugar nenhum
    const semRede = [
      'import runpy, urllib.request',
      'def rede(*a, **k): raise RuntimeError("REDE")',
      'urllib.request.urlopen = rede',
      'runpy.run_path("scripts/seed-via-mcp.py", run_name="__main__")',
    ].join('\n');
    const r = spawnSync('/usr/bin/python3', ['-c', semRede], { encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('seed recusado');
    expect(r.stdout + r.stderr).not.toContain('REDE');
  });

  it('seed-test-data.sql so insere dentro da transacao que exige banco descartavel', () => {
    const sql = readFileSync('scripts/seed-test-data.sql', 'utf8');
    const trava = sql.indexOf("current_setting('fuxico.banco_de_teste', true)");
    expect(sql.indexOf('BEGIN;')).toBeLessThan(trava);
    expect(trava).toBeGreaterThan(-1);
    expect(trava).toBeLessThan(sql.indexOf('INSERT INTO'));
    expect(sql.trimEnd().endsWith('COMMIT;')).toBe(true);
  });

  it('o fluxo oficial reconhece a migration dos 15 registros e por isso a aplica', () => {
    const sql = readFileSync(
      'supabase/migrations/20270102120000_email_registros_de_teste_nao_enviados.sql',
      'utf8'
    );
    expect(objetosDa(sql)).toEqual([
      { tipo: 'coluna', nome: 'tracked_emails', extra: 'delivery_status_anterior' },
    ]);
  });
});
