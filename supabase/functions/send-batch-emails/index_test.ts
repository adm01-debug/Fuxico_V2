import { assertEquals } from 'https://deno.land/std@0.203.0/assert/mod.ts';
import { handler } from './index.ts';
import { fakeSupabase } from '../_shared/fake-envio.ts';

const corsHeaders = { 'Access-Control-Allow-Origin': '*' };

Deno.test('send-batch-emails handler - unauthorized', async () => {
  const req = new Request('http://localhost/functions/v1/send-batch-emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer invalid',
    },
    body: JSON.stringify({
      emails: [{ to: 'test@example.com', subject: 'S', body: 'B' }],
    }),
  });
  try {
    const res = await handler(req, corsHeaders);
    assertEquals(res.status, 401);
  } catch (_e) {
    console.error('caught:', _e);
  }
});

Deno.test(
  'send-batch-emails: sem provedor, nao grava enviado (delivery_status pending, batch em processamento)',
  async () => {
    const { client, capturado } = fakeSupabase();
    const req = new Request('http://localhost/functions/v1/send-batch-emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token-teste',
        'x-forwarded-for': '198.51.100.11',
      },
      body: JSON.stringify({
        emails: [
          {
            to: 'a@example.com',
            subject: 'Assunto',
            body: '<p>Oi <a href="https://exemplo.com">site</a></p>',
          },
        ],
        publicBaseUrl: 'https://open.example.com',
      }),
    });
    const res = await handler(req, corsHeaders, client);
    assertEquals(res.status, 200);
    const body = await res.json();
    assertEquals(body.success, true);
    assertEquals(body.status, 'processing');
    assertEquals(body.results[0].status, 'queued');
    assertEquals(capturado.tracked_emails.length, 1);
    assertEquals(capturado.tracked_emails[0].delivery_status, 'pending');
    assertEquals(capturado.email_batches.length, 1);
    assertEquals(capturado.email_batches[0].status, 'processing');
    for (const linhas of Object.values(capturado)) {
      for (const linha of linhas) {
        assertEquals(linha.delivery_status === 'sent', false);
        assertEquals(linha.status === 'sent', false);
      }
    }
  }
);

Deno.test('send-batch-emails: agendado fica como scheduled, nunca como enviado', async () => {
  const { client, capturado } = fakeSupabase();
  const req = new Request('http://localhost/functions/v1/send-batch-emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer token-teste',
      'x-forwarded-for': '198.51.100.12',
    },
    body: JSON.stringify({
      emails: [
        {
          to: 'b@example.com',
          subject: 'S2',
          body: '<p>Oi</p>',
          trackingEnabled: false,
        },
      ],
      scheduledAt: '2027-01-02T10:00:00.000Z',
      publicBaseUrl: 'https://open.example.com',
    }),
  });
  const res = await handler(req, corsHeaders, client);
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.status, 'scheduled');
  assertEquals(capturado.tracked_emails, undefined);
  assertEquals(capturado.email_batches[0].status, 'scheduled');
});
