-- =============================================================================
-- E283 - Notificacao do destinatario (aberto, clicado, respondido, devolvido)
--
-- Problema: o pixel e o redirecionador gravavam o evento em tracking_events e
-- paravam ali. O cliente que configurou um webhook nunca recebia o aviso, mesmo
-- com a porta de saida `webhook-dispatch` pronta e o webhook ativo no banco.
--
-- Solucao: um gatilho AFTER INSERT em tracking_events chama, de forma
-- assincrona e best-effort, a funcao de borda `notify-recipient-events`, que
-- traduz o evento e o entrega ao `webhook-dispatch`.
--
-- Por que gatilho: cobre todos os produtores de tracking_events (track-pixel,
-- track-link, track-beacon, track-standalone-link, track-document) sem alterar
-- nenhuma delas.
--
-- Risco assumido: net.http_post e assincrono (fila do pg_net). Falha de rede,
-- funcao fora do ar ou webhook inexistente NAO quebram o INSERT e NAO afetam a
-- resposta ao pixel. Nenhuma tabela, coluna ou dado existente e alterado.
-- =============================================================================

-- A tabela so aceitava open e click, entao reply e bounce nunca chegavam
-- a lugar nenhum: o E283 promete os tres eventos, o CHECK tem de aceitar.
ALTER TABLE public.tracking_events
  DROP CONSTRAINT IF EXISTS tracking_events_event_type_check;
ALTER TABLE public.tracking_events
  ADD CONSTRAINT tracking_events_event_type_check
  CHECK (event_type = ANY (ARRAY['open'::text, 'click'::text, 'reply'::text, 'bounce'::text]));

CREATE OR REPLACE FUNCTION public.notify_recipient_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.event_type NOT IN ('open', 'click', 'reply', 'bounce') THEN
    RETURN NEW;
  END IF;

  BEGIN
    PERFORM net.http_post(
      -- Literal de proposito: app.settings.supabase_url nao esta definido neste
      -- projeto (pg_settings nao tem nenhuma chave app.settings.*), e a versao
      -- anterior montava 'null/functions/v1/...' e falhava calada no EXCEPTION.
      url     := 'https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/notify-recipient-events',
      body    := jsonb_build_object(
                   'event_type',       NEW.event_type,
                   'tracking_id',      NEW.tracking_id,
                   'tracking_event_id', NEW.id
                 ),
      headers := '{"Content-Type": "application/json"}'::jsonb,
      timeout_milliseconds := 5000
    );
  EXCEPTION WHEN OTHERS THEN
    -- O aviso e acessorio: nunca derruba a gravacao do evento de tracking.
    RAISE WARNING 'notify_recipient_event: % %', SQLSTATE, SQLERRM;
  END;

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION public.notify_recipient_event() IS
  'E283: avisa a funcao de borda notify-recipient-events a cada evento de destinatario. Best-effort, nao bloqueia o INSERT.';

DROP TRIGGER IF EXISTS trg_notify_recipient_event ON public.tracking_events;

-- Funcao SECURITY DEFINER so pode ser executada pelo dono do gatilho.
-- Sem isto ela herda EXECUTE para PUBLIC e qualquer visitante sem login
-- consegue chamar a function pela API REST.
REVOKE ALL ON FUNCTION public.notify_recipient_event() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.notify_recipient_event() FROM anon, authenticated;

CREATE TRIGGER trg_notify_recipient_event
AFTER INSERT ON public.tracking_events
FOR EACH ROW
EXECUTE FUNCTION public.notify_recipient_event();

COMMENT ON TRIGGER trg_notify_recipient_event ON public.tracking_events IS
  'E283: liga o aviso ao destinatario. Desfazer em supabase/voltas/20261230120000_recipient_event_notifications/volta.sql';
