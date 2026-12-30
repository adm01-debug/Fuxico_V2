// =============================================================================
// FUXICO - Notificacao do destinatario (E283)
// Arquivo: supabase/functions/notify-recipient-events/index.ts
// Descricao: Fecha o laco do tracking. Quando o destinatario abre, clica,
//            responde ou o e-mail volta (bounce), a ficha do contato passa a
//            registrar o evento e, se o cliente configurou um webhook, o
//            evento tambem e entregue via `webhook-dispatch`.
//
// Gatilho: TRIGGER trg_notify_recipient_event em tracking_events
//          (ver supabase/migrations/*_recipient_event_notifications.sql)
// Contrato do corpo (valores de tracking_events.event_type):
//   { "event_type": "open" | "click" | "reply" | "bounce",
//     "tracking_id": "...", "tracking_event_id": "uuid" }
// =============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { publicHandler } from '../_shared/security-middleware.ts';
import { secureJsonResponse, secureErrorResponse } from '../_shared/security-headers.ts';
import { isWebhookUrlSafe } from '../_shared/url-validator.ts';

type EventType = 'sent' | 'open' | 'click' | 'reply' | 'bounce';

interface Payload {
  event_type?: string;
  tracking_id?: string;
  tracking_event_id?: string;
}

const ALLOWED_EVENTS: readonly EventType[] = ['open', 'click', 'reply', 'bounce'];

/** Valor cru gravado em tracking_events -> nome do evento entregue ao webhook. */
const WEBHOOK_EVENT_NAME: Record<EventType, string> = {
  sent: 'email.sent',
  open: 'email.opened',
  click: 'email.clicked',
  reply: 'email.replied',
  bounce: 'email.bounced',
};

const DISPATCH_TIMEOUT_MS = 8_000;

function getCorrelationId(req: Request): string {
  return req.headers.get('x-request-id') ?? crypto.randomUUID();
}

/**
 * Chama a porta de saida `webhook-dispatch`. Best-effort: a falha de entrega
 * nunca pode quebrar o registro do evento nem a resposta ao pixel de tracking.
 */
async function dispatchWebhook(
  baseUrl: string,
  serviceKey: string,
  userId: string,
  webhookEvent: string,
  data: Record<string, unknown>,
): Promise<'delivered' | 'skipped' | 'failed'> {
  const dispatcherUrl = `${baseUrl}/functions/v1/webhook-dispatch`;

  try {
    if (!isWebhookUrlSafe(dispatcherUrl)) {
      console.error('[notify-recipient-events] URL do dispatcher rejeitada pela validacao');
      return 'failed';
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DISPATCH_TIMEOUT_MS);

    try {
      const res = await fetch(dispatcherUrl, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${serviceKey}`,
        },
        body: JSON.stringify({ userId, eventType: webhookEvent, payload: { tracking_id: data.tracking_id, id: data.tracking_event_id, ...data } }),
      });

      if (!res.ok) {
        console.error('[notify-recipient-events] dispatcher respondeu', res.status);
        return 'failed';
      }

      const body = await res.json().catch(() => ({}));
      const parsed = body as { skipped?: boolean; success?: boolean };
      if (parsed.skipped) return 'skipped';
      // O dispatcher responde 200 mesmo quando o destino falha; a verdade esta em success.
      if (parsed.success !== true) {
        console.warn('[notify-recipient-events] webhook nao entregou', webhookEvent);
        return 'not_delivered';
      }
      return 'delivered';
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    console.error('[notify-recipient-events] falha ao chamar dispatcher', error);
    return 'failed';
  }
}

export async function handler(req: Request, corsHeaders: Record<string, string>) {
  const correlationId = getCorrelationId(req);

  if (req.method !== 'POST') {
    return secureJsonResponse(
      { error: 'METHOD_NOT_ALLOWED', correlationId },
      405,
      corsHeaders,
    );
  }

  let body: Payload;
  try {
    body = await req.json();
  } catch {
    return secureJsonResponse({ error: 'INVALID_JSON', correlationId }, 400, corsHeaders);
  }

  const event = body.event_type as EventType | undefined;
  if (!event || !ALLOWED_EVENTS.includes(event)) {
    return secureJsonResponse(
      { error: 'INVALID_EVENT_TYPE', allowed: ALLOWED_EVENTS, correlationId },
      400,
      corsHeaders,
    );
  }

  if (!body.tracking_id) {
    return secureJsonResponse({ error: 'MISSING_TRACKING_ID', correlationId }, 400, corsHeaders);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) {
    return secureErrorResponse({ error: 'CONFIG_ERROR' }, 500, corsHeaders);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // O tracking_id e a ponte entre o evento e o dono do e-mail.
  const { data: tracked, error: trackedError } = await supabase
    .from('tracked_emails')
    .select('id, user_id, recipient_email, subject, campaign_id')
    .eq('tracking_id', body.tracking_id)
    .maybeSingle();

  if (trackedError) {
    console.error('[notify-recipient-events] erro ao ler tracked_emails', trackedError.message);
    return secureErrorResponse({ error: 'DB_ERROR', message: trackedError.message }, 500, corsHeaders);
  }

  if (!tracked) {
    // O pixel dispara antes de o remetente existir: nao e erro, e so nada a avisar.
    return secureJsonResponse({ ok: true, skipped: 'unknown_tracking_id', correlationId });
  }

  const payload = {
    tracking_id: body.tracking_id,
    tracking_event_id: body.tracking_event_id ?? null,
    recipient_email: tracked.recipient_email,
    subject: tracked.subject,
    campaign_id: tracked.campaign_id,
    occurred_at: new Date().toISOString(),
    source: 'fuxico-tracking',
  };

  // O evento ja esta gravado em tracking_events pelo trigger; aqui so falta
  // avisar quem assinou o webhook. Sem webhook ativo a funcao e no-op.
  const delivery = await dispatchWebhook(
    supabaseUrl,
    serviceKey,
    tracked.user_id,
    WEBHOOK_EVENT_NAME[event],
    payload,
  );

  return secureJsonResponse({
    ok: true,
    event,
    tracking_id: body.tracking_id,
    delivery,
    correlationId,
  });
}

Deno.serve(publicHandler(handler));
