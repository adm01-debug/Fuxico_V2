-- E660: os 15 registros de teste de tracked_emails deixam de contar como enviados.
--
-- Causa: scripts/seed-via-mcp.py gravou e-mails ficticios como "delivered"/"bounced";
-- nenhum saiu. Passam a "pending" (a tela mostra "Nao enviado").
-- A situacao anterior fica em delivery_status_anterior; nada e apagado.
-- Alcanca so os pares (tracking_id, destinatario) do script. Repetir nao muda nada.
-- Desfazer: supabase/voltas/20270102120000_email_registros_de_teste_nao_enviados/volta.sql.

ALTER TABLE public.tracked_emails ADD COLUMN IF NOT EXISTS delivery_status_anterior text;

UPDATE public.tracked_emails AS t
   SET delivery_status_anterior = t.delivery_status,
       delivery_status = 'pending'
  FROM (VALUES
    ('track_001_abc', 'cliente1@empresa.com'),
    ('track_002_def', 'cliente2@empresa.com'),
    ('track_003_ghi', 'cliente3@empresa.com'),
    ('track_004_jkl', 'cliente4@empresa.com'),
    ('track_005_mno', 'cliente5@empresa.com'),
    ('track_006_pqr', 'cliente6@empresa.com'),
    ('track_007_stu', 'cliente7@empresa.com'),
    ('track_008_vwx', 'cliente8@empresa.com'),
    ('track_009_yza', 'cliente9@empresa.com'),
    ('track_010_bcd', 'cliente10@empresa.com'),
    ('track_011_efg', 'cliente11@empresa.com'),
    ('track_012_hij', 'cliente12@empresa.com'),
    ('track_013_klm', 'cliente13@empresa.com'),
    ('track_014_nop', 'cliente14@empresa.com'),
    ('track_015_qrs', 'cliente15@empresa.com')
  ) AS teste (tracking_id, recipient_email)
 WHERE t.tracking_id = teste.tracking_id
   AND t.recipient_email = teste.recipient_email
   AND t.delivery_status IN ('sent', 'delivered', 'bounced')
   AND t.delivery_status_anterior IS NULL;
