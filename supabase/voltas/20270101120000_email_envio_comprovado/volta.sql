-- Desfazer da E660 (id do provedor de e-mail + trava de "enviado" comprovado).
--
-- Ordem: primeiro as travas (constraints), depois as colunas. Sem CASCADE.
--
-- Guarda: se um registro novo ja tiver sido gravado "enviado" usando a coluna,
-- a coluna carrega dado que o desfazer apagaria. Nesse caso o desfazer RECUSA
-- (RAISE EXCEPTION) em vez de perder a prova de envio.

\set ON_ERROR_STOP on
BEGIN;

DO $$
DECLARE
  v_exec integer;
  v_rep integer;
BEGIN
  SELECT count(*) INTO v_exec
    FROM public.sequence_step_executions
   WHERE provider_message_id IS NOT NULL;
  SELECT count(*) INTO v_rep
    FROM public.scheduled_reports
   WHERE last_provider_message_id IS NOT NULL;

  IF v_exec > 0 OR v_rep > 0 THEN
    RAISE EXCEPTION
      'E660: recusado desfazer -- ha % execucao(oes) de sequencia e % relatorio(s) com provider_message_id gravado; apagar as colunas perderia a prova de envio',
      v_exec, v_rep;
  END IF;
  RAISE NOTICE 'E660: nada a desfazer nos dados (nenhum id de provedor gravado).';
END $$;

ALTER TABLE public.sequence_step_executions
  DROP CONSTRAINT IF EXISTS sequence_step_executions_sent_exige_id;

ALTER TABLE public.scheduled_reports
  DROP CONSTRAINT IF EXISTS scheduled_reports_sent_exige_id;

ALTER TABLE public.sequence_step_executions
  DROP COLUMN IF EXISTS provider_message_id;

ALTER TABLE public.scheduled_reports
  DROP COLUMN IF EXISTS last_provider_message_id;

COMMIT;
