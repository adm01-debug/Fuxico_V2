import { describe, expect, it } from 'vitest';
// @ts-expect-error -- programa .mjs do fluxo de banco, sem arquivo de tipos
import { objetosDa, sqlDeExiste } from '../../../scripts/db/formato-migration.mjs';

const CORPO = "\nBEGIN\n  -- comentario faz parte do corpo\n  RETURN 'a;b';\nEND;\n";
/** O mesmo que `select md5(prosrc)` devolve no Postgres para este corpo. */
const MD5_DO_CORPO = '4df91d7f91078fc7da0f551b2f0c517c';
const SQL = `-- troca so o corpo\nCREATE OR REPLACE FUNCTION public.pontua(p uuid, t text DEFAULT 'x')\nRETURNS text LANGUAGE plpgsql SET search_path = public AS $fn$${CORPO}$fn$;`;

describe('objetos de uma migration que só troca o corpo da função', () => {
  it('leva o md5 do corpo, igual ao que o banco guarda em prosrc', () => {
    expect(objetosDa(SQL, { compararFuncao: true })).toEqual([
      { tipo: 'funcao', nome: 'pontua', extra: '', md5: MD5_DO_CORPO },
    ]);
  });

  it('a consulta só diz que existe quando o corpo é o mesmo', () => {
    expect(sqlDeExiste(objetosDa(SQL, { compararFuncao: true }))).toContain(
      `md5(p.prosrc) = '${MD5_DO_CORPO}'`
    );
  });

  it('a reconciliação do histórico continua olhando só o nome', () => {
    const alvos = objetosDa(SQL);
    expect(alvos).toEqual([{ tipo: 'funcao', nome: 'pontua', extra: '' }]);
    expect(sqlDeExiste(alvos)).not.toContain('md5(');
  });

  it('duas funções no mesmo arquivo não trocam de corpo', () => {
    const outra = SQL.replace('pontua', 'mede')
      .replace(CORPO, ' SELECT 1 ')
      .split('$fn$')
      .join('$$');
    const alvos = objetosDa(`${SQL}\n${outra}`, { compararFuncao: true }) as {
      nome: string;
      md5?: string;
    }[];
    expect(alvos.map((a) => [a.nome, a.md5])).toEqual([
      ['pontua', MD5_DO_CORPO],
      ['mede', '0df94e01a9bac1ebb35ed4cfae23bb4f'],
    ]);
  });
});
