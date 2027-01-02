-- E660: so os registros do script de teste sao remarcados. Roda em transacao e desfaz.
--   psql "$URL_ADMIN" -v ON_ERROR_STOP=1 -f supabase/tests/e660_registros_de_teste.test.sql
BEGIN;

INSERT INTO auth.users (id, email)
VALUES ('00000000-0000-0000-0000-0000000e6601', 'dono@exemplo.com');

-- dois do script (um entregue, um devolvido) e dois parecidos que NAO sao dele
INSERT INTO public.tracked_emails
  (tracking_id, user_id, recipient_email, subject, sender_email, delivery_status)
SELECT id, '00000000-0000-0000-0000-0000000e6601', para, 'teste', 'dono@exemplo.com', estado
  FROM (VALUES
    ('track_001_abc', 'cliente1@empresa.com', 'delivered'),
    ('track_015_qrs', 'cliente15@empresa.com', 'bounced'),
    ('track_002_def', 'contato@exemplo.com', 'delivered'),
    ('e660-real', 'cliente1@empresa.com', 'sent')
  ) AS v (id, para, estado);

\i supabase/migrations/20270102120000_email_registros_de_teste_nao_enviados.sql
\i supabase/migrations/20270102120000_email_registros_de_teste_nao_enviados.sql

DO $$
DECLARE
  v text;
BEGIN
  SELECT string_agg(tracking_id || '=' || delivery_status || '/' ||
                    coalesce(delivery_status_anterior, '-'), ' ' ORDER BY tracking_id COLLATE "C")
    INTO v FROM public.tracked_emails
   WHERE user_id = '00000000-0000-0000-0000-0000000e6601';
  IF v IS DISTINCT FROM 'e660-real=sent/- track_001_abc=pending/delivered '
       || 'track_002_def=delivered/- track_015_qrs=pending/bounced' THEN
    RAISE EXCEPTION 'E660: %', v;
  END IF;
END $$;

ROLLBACK;
