-- Desfazer de 20261231120000_porta_indicadores_360_fuxico.sql e
-- 20261231120001_porta_indicadores_360_chaves_admin.sql
-- Apaga a tabela public.indicadores_360_chaves, a visao mascarada
-- public.indicadores_360_chaves_publicas e as cinco funcoes da porta.
-- A tabela so guarda NOME e HASH SHA-256 das chaves; a chave em claro nunca e
-- gravada. Portanto nao existe dado de negocio perdido aqui: o que se perde sao
-- os cadastros de chave (emissor precisa emitir de novo depois de reaplicar).
-- Nenhuma tabela de negocio e tocada e nenhum valor de coluna e alterado.

\set ON_ERROR_STOP on
BEGIN;

DROP FUNCTION IF EXISTS public.indicadores_360_fuxico(timestamptz);
DROP FUNCTION IF EXISTS public.indicadores_360_fuxico_calcular(timestamptz);
DROP FUNCTION IF EXISTS public.indicadores_360_chave_emitir(text);
DROP FUNCTION IF EXISTS public.indicadores_360_chave_revogar(text);
DROP FUNCTION IF EXISTS public.indicadores_360_versao(text);

DROP VIEW  IF EXISTS public.indicadores_360_chaves_publicas;

-- Guarda de vazio: a tabela de chaves nao pode ser apagada com cadastro dentro.
-- Se houver chave ativa, o desfazer para aqui e diz o que fazer, em vez de
-- levantar a mao e perder os cadastros em silencio.
DO $guarda$
DECLARE
  v_total bigint;
BEGIN
  IF to_regclass('public.indicadores_360_chaves') IS NULL THEN
    RETURN;
  END IF;
  EXECUTE 'SELECT count(*) FROM public.indicadores_360_chaves' INTO v_total;
  IF v_total > 0 THEN
    RAISE EXCEPTION
      'desfazer recusado: public.indicadores_360_chaves tem % chave(s); revogue e confira antes', v_total
      USING HINT = 'Se a perda e intencional, rode: DROP TABLE public.indicadores_360_chaves;';
  END IF;
END
$guarda$;

DROP TABLE IF EXISTS public.indicadores_360_chaves;

COMMIT;
