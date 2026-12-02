-- Consolida as duas constraints de delivery_status em tracked_emails.
-- A tabela herdou _check (20260711192320, sem opened/clicked/rejected) e
-- depois ganhou _valid (20260712195355, que nao dropou a anterior). A
-- interseccao das duas rejeitava opened, clicked, rejected, deferred e
-- complained -- estados legitimos de provedor de e-mail.
DO $$
DECLARE
  v_invalid bigint;
BEGIN
  SELECT count(*) INTO v_invalid
  FROM public.tracked_emails
  WHERE delivery_status IS NOT NULL
    AND delivery_status NOT IN (
      'pending','sent','delivered','opened','clicked',
      'bounced','failed','deferred','complained','rejected'
    );

  IF v_invalid > 0 THEN
    RAISE EXCEPTION 'tracked_emails tem % linhas com delivery_status fora do dominio unificado; corrija antes de aplicar', v_invalid;
  END IF;
END $$;

ALTER TABLE public.tracked_emails
  DROP CONSTRAINT IF EXISTS tracked_emails_delivery_status_check;

ALTER TABLE public.tracked_emails
  DROP CONSTRAINT IF EXISTS tracked_emails_delivery_status_valid;

ALTER TABLE public.tracked_emails
  ADD CONSTRAINT tracked_emails_delivery_status_valid
  CHECK (
    delivery_status IS NULL OR delivery_status IN (
      'pending','sent','delivered','opened','clicked',
      'bounced','failed','deferred','complained','rejected'
    )
  );

COMMENT ON CONSTRAINT tracked_emails_delivery_status_valid ON public.tracked_emails IS
  'Dominio unico de delivery_status apos consolidacao das constraints duplicadas (_check de 20260711192320 e _valid de 20260712195355).';