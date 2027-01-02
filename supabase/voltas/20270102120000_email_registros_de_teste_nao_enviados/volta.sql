-- Desfazer: devolve a situacao anterior e so entao remove a coluna (que vira copia).
-- Recusa se algum registro remarcado ja mudou de estado: a coluna seria a unica
-- memoria do valor antigo. O numero de version nao volta (o gatilho so incrementa).

\set ON_ERROR_STOP on
BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'tracked_emails'
       AND column_name = 'delivery_status_anterior'
  ) THEN
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.tracked_emails
     WHERE delivery_status_anterior IS NOT NULL
       AND delivery_status IS DISTINCT FROM 'pending'
  ) THEN
    RAISE EXCEPTION 'desfazer recusado: ha registro remarcado que mudou de estado depois';
  END IF;

  UPDATE public.tracked_emails
     SET delivery_status = delivery_status_anterior
   WHERE delivery_status_anterior IS NOT NULL;

  ALTER TABLE public.tracked_emails DROP COLUMN delivery_status_anterior;
END $$;

COMMIT;
