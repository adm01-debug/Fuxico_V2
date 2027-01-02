-- E660: pendente ou falho nunca conta como enviado. Roda em transacao e desfaz.
--   psql "$URL_ADMIN" -v ON_ERROR_STOP=1 -f supabase/tests/e660_contadores_envio_comprovado.test.sql
BEGIN;

INSERT INTO auth.users (id, email)
VALUES ('00000000-0000-0000-0000-0000000e6600', 'dono@exemplo.com');

SELECT set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000e6600","role":"authenticated"}', true);

INSERT INTO public.tracked_emails
  (tracking_id, user_id, recipient_email, subject, sender_email, delivery_status)
SELECT 'e660-' || estado, '00000000-0000-0000-0000-0000000e6600',
       'contato@exemplo.com', 'teste', 'dono@exemplo.com', estado
FROM unnest(ARRAY['pending', 'failed', 'delivered', 'bounced']) AS estado;

REFRESH MATERIALIZED VIEW public.email_stats_mv;

SELECT public.update_contact_score(
  '00000000-0000-0000-0000-0000000e6600', 'contato@exemplo.com');

DO $$
DECLARE
  v_contato integer;
  v_dominio bigint;
BEGIN
  SELECT total_emails_sent INTO v_contato FROM public.contact_scores
   WHERE user_id = '00000000-0000-0000-0000-0000000e6600' AND email = 'contato@exemplo.com';
  SELECT total_sent INTO v_dominio
    FROM public.calculate_domain_deliverability('00000000-0000-0000-0000-0000000e6600');
  IF v_contato IS DISTINCT FROM 2 OR v_dominio IS DISTINCT FROM 2 THEN
    RAISE EXCEPTION 'E660: contato=% dominio=% (esperado 2 e 2)', v_contato, v_dominio;
  END IF;
END $$;

ROLLBACK;
