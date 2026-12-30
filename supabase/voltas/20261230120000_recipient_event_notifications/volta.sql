-- Desfazer de 20261230120000_recipient_event_notifications (E283).
-- Remove apenas o gatilho e a funcao criados pela migration. Nenhuma tabela,
-- coluna, linha ou permissao existente e tocada.

DROP TRIGGER IF EXISTS trg_notify_recipient_event ON public.tracking_events;

DROP FUNCTION IF EXISTS public.notify_recipient_event();
