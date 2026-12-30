-- Desfazer de 20261231120001_porta_indicadores_360_chaves_admin.sql
-- Apaga as tres funcoes de administracao da porta: emissao de chave, revogacao
-- de chave e a versao do contrato. As funcoes nao guardam estado; as chaves
-- vivem na tabela public.indicadores_360_chaves, desfeita pelo volta.sql de
-- 20261231120000_porta_indicadores_360_fuxico.
-- O IF EXISTS deixa este arquivo rodar sozinho ou depois do outro, sem erro.

\set ON_ERROR_STOP on
BEGIN;

DROP FUNCTION IF EXISTS public.indicadores_360_versao(text);
DROP FUNCTION IF EXISTS public.indicadores_360_chave_revogar(text);
DROP FUNCTION IF EXISTS public.indicadores_360_chave_emitir(text);

COMMIT;
