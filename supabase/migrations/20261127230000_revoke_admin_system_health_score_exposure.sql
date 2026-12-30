-- FIX: admin_system_health_score() era EXECUTE para anon e authenticated.
--
-- A funcao ja barra nao-admin com RAISE EXCEPTION 42501 (linha do has_role), entao
-- nao havia vazamento de dado. O problema e exposicao: qualquer visitante anonimo
-- podia chamar o endpoint e receber o erro, o que serve para enumerar a superficie
-- administrativa (SEC-02 do BACKEND_AUDIT_REPORT).
--
-- As demais 44 funcoes admin_* do schema ja tinham ACL restrita a postgres e
-- service_role. Esta era a unica excecao.
--
-- O acesso legitimo continua: o painel chama via edge function admin-rpc, que usa
-- service_role. is_service_context() segue liberando esse caminho.

REVOKE EXECUTE ON FUNCTION public.admin_system_health_score() FROM anon;
REVOKE EXECUTE ON FUNCTION public.admin_system_health_score() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_system_health_score() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.admin_system_health_score() TO service_role;

-- PERF-01 do BACKEND_AUDIT_REPORT: admin_ops_dashboard consulta pg_stat_activity e
-- cron.job_run_details sem limite. Sem statement_timeout, uma carga alta pode fazer
-- o painel segurar a query por minutos. A funcao inteira fica como esta; so envolve
-- a chamada com um teto de tempo, restaurando a sessao ao final da transacao.
DO $$
DECLARE
  v_src text;
BEGIN
  SELECT prosrc INTO v_src
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'admin_ops_dashboard';

  IF v_src IS NULL THEN
    RAISE NOTICE 'admin_ops_dashboard inexistente, pulando PERF-01';
  ELSIF v_src ILIKE '%statement_timeout%' THEN
    RAISE NOTICE 'admin_ops_dashboard ja tem statement_timeout, pulando';
  ELSE
    v_src := replace(
      v_src,
      'BEGIN' || chr(10) || '  IF NOT public.has_role',
      'BEGIN' || chr(10) ||
      '  PERFORM set_config(''statement_timeout'', ''5000'', true);' || chr(10) ||
      '  IF NOT public.has_role'
    );
    EXECUTE 'CREATE OR REPLACE FUNCTION public.admin_ops_dashboard() RETURNS jsonb ' ||
            'LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $body$' ||
            v_src || '$body$';
    RAISE NOTICE 'admin_ops_dashboard recebeu statement_timeout de 5s';
  END IF;
END $$;
