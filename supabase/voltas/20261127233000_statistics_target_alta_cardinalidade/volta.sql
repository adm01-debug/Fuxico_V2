-- Desfazer de 20261127233000_statistics_target_alta_cardinalidade.sql
-- Nao apaga dado e nao altera valor de coluna. Devolve o statistics target
-- das 9 colunas ao padrao do servidor (-1) e reanalisa para o planner voltar
-- a amostrar como antes.

\set ON_ERROR_STOP on
BEGIN;

ALTER TABLE public.tracked_emails        ALTER COLUMN tracking_id     SET STATISTICS -1;
ALTER TABLE public.tracked_emails        ALTER COLUMN user_id         SET STATISTICS -1;
ALTER TABLE public.tracked_emails        ALTER COLUMN recipient_email SET STATISTICS -1;
ALTER TABLE public.sequence_enrollments  ALTER COLUMN sequence_id     SET STATISTICS -1;
ALTER TABLE public.sequence_enrollments  ALTER COLUMN user_id         SET STATISTICS -1;
ALTER TABLE public.campaigns             ALTER COLUMN user_id         SET STATISTICS -1;
ALTER TABLE public.email_sequences       ALTER COLUMN user_id         SET STATISTICS -1;
ALTER TABLE public.contact_scores        ALTER COLUMN user_id         SET STATISTICS -1;
ALTER TABLE public.domain_reputation     ALTER COLUMN user_id         SET STATISTICS -1;

COMMIT;

ANALYZE public.tracked_emails;
ANALYZE public.sequence_enrollments;
ANALYZE public.campaigns;
ANALYZE public.email_sequences;
ANALYZE public.contact_scores;
ANALYZE public.domain_reputation;
