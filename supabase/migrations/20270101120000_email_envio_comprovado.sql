-- E660: "enviado" so vale com envio comprovado pelo provedor (id da mensagem).
--
-- Causa: o Fuxico gravava status "enviado" sem que o provedor de e-mail tivesse
-- aceitado a mensagem. Passa a existir a coluna com o id devolvido pelo provedor
-- e uma trava que recusa gravar "enviado" sem esse id.
--
-- Regras que esta migration respeita:
--   * nao apaga linha nem coluna; os dois campos nascem nulos para o historico;
--   * as travas sao NOT VALID: valem para toda gravacao nova, sem exigir que os
--     registros antigos ja tenham id (a reclassificacao dos antigos e operacao
--     separada, medida e proposta na PR);
--   * o desfazer esta em supabase/voltas/20270101120000_email_envio_comprovado/volta.sql.

-- 1. Id da mensagem no provedor de e-mail (Resend).
ALTER TABLE public.sequence_step_executions
  ADD COLUMN IF NOT EXISTS provider_message_id TEXT;

ALTER TABLE public.scheduled_reports
  ADD COLUMN IF NOT EXISTS last_provider_message_id TEXT;

-- 2. Travas. "enviado" sem id do provedor deixa de ser gravavel.
ALTER TABLE public.sequence_step_executions
  ADD CONSTRAINT sequence_step_executions_sent_exige_id
  CHECK (
    status <> 'sent'
    OR (provider_message_id IS NOT NULL AND length(btrim(provider_message_id)) > 0)
  ) NOT VALID;

ALTER TABLE public.scheduled_reports
  ADD CONSTRAINT scheduled_reports_sent_exige_id
  CHECK (
    last_sent_at IS NULL
    OR (last_provider_message_id IS NOT NULL AND length(btrim(last_provider_message_id)) > 0)
  ) NOT VALID;

COMMENT ON COLUMN public.sequence_step_executions.provider_message_id IS
  'Id da mensagem devolvido pelo provedor de e-mail. Obrigatorio quando status = sent (E660).';

COMMENT ON COLUMN public.scheduled_reports.last_provider_message_id IS
  'Id da mensagem devolvido pelo provedor no ultimo envio. Obrigatorio quando last_sent_at esta preenchido (E660).';
