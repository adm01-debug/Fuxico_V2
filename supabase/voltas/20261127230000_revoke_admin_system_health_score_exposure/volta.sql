-- Desfazer de 20261127230000_revoke_admin_system_health_score_exposure.sql
-- Nao apaga dado. Devolve permissao de execucao e remove o teto de tempo.
-- Volta 1: devolve EXECUTE de admin_system_health_score() a authenticated,
--          como estava antes do REVOKE. NAO devolve a anon: visitante sem login
--          nunca mais alcanca esta funcao, nem pelo desfazer.
-- Volta 2: remove a linha do set_config('statement_timeout','5000',true) que a
--          migration injetou no inicio do corpo de admin_ops_dashboard().
--          O comentario original do arquivo documenta que a funcao ja barra
--          nao-admin com RAISE EXCEPTION 42501, entao o REVOKE era so reducao de
--          superficie: devolver nao reabre vazamento de dado.

\set ON_ERROR_STOP on
BEGIN;

GRANT EXECUTE ON FUNCTION public.admin_system_health_score() TO authenticated;

DO $$
DECLARE
  v_src text;
  v_novo text;
BEGIN
  SELECT prosrc INTO v_src
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'admin_ops_dashboard';

  IF v_src IS NULL THEN
    RAISE NOTICE 'admin_ops_dashboard inexistente, nada a desfazer';
  ELSIF v_src NOT LIKE '%statement_timeout%' THEN
    RAISE NOTICE 'admin_ops_dashboard nao tem statement_timeout, nada a desfazer';
  ELSE
    v_novo := regexp_replace(
      v_src,
      '[[:space:]]*PERFORM set_config\(''statement_timeout'', ''5000'', true\);',
      '',
      'g'
    );
    IF v_novo = v_src THEN
      RAISE NOTICE 'statement_timeout nao esta no formato injetado, corpo mantido';
    ELSE
      EXECUTE 'CREATE OR REPLACE FUNCTION public.admin_ops_dashboard() RETURNS jsonb ' ||
              'LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $body$' ||
              v_novo || '$body$';
      RAISE NOTICE 'statement_timeout removido de admin_ops_dashboard';
    END IF;
  END IF;
END $$;

COMMIT;
