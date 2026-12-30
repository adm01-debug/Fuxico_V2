-- Desfazer de 20261230120000_recipient_event_notifications (E283).
-- Remove o gatilho e a funcao e devolve o CHECK de event_type ao original
-- (open, click). Nenhuma tabela, coluna ou linha e apagada.

DROP TRIGGER IF EXISTS trg_notify_recipient_event ON public.tracking_events;

DROP FUNCTION IF EXISTS public.notify_recipient_event();

ALTER TABLE public.tracking_events
  DROP CONSTRAINT IF EXISTS tracking_events_event_type_check;
ALTER TABLE public.tracking_events
  ADD CONSTRAINT tracking_events_event_type_check
  CHECK (event_type = ANY (ARRAY['open'::text, 'click'::text]));
