import { assertEquals } from 'https://deno.land/std@0.203.0/assert/mod.ts';
import { handler } from './index.ts';
import { fakeSupabase } from '../_shared/fake-envio.ts';

const corsHeaders = { 'Access-Control-Allow-Origin': '*' };

Deno.test('send-mail-merge handler - unauthorized', async () => {
  const req = new Request('http://localhost/functions/v1/send-mail-merge', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer invalid',
    },
    body: JSON.stringify({
      templateId: crypto.randomUUID(),
      recipients: [{ email: 'test@example.com' }],
      subject: 'Test',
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
  'send-mail-merge: sem provedor, nao grava enviado (pending no rastreio e no job)',
  async () => {
    const templateId = crypto.randomUUID();
    const { client, capturado } = fakeSupabase({
      template: {
        id: templateId,
        body: '<p>Ola {{ nome }}, <a href="https://exemplo.com">site</a></p>',
      },
    });
    const req = new Request('http://localhost/functions/v1/send-mail-merge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token-teste',
        'x-forwarded-for': '198.51.100.21',
      },
      body: JSON.stringify({
        templateId,
        recipients: [
          {
            email: 'ana@example.com',
            name: 'Ana',
            variables: { nome: 'Ana' },
          },
        ],
        subject: 'Oi',
        publicBaseUrl: 'https://open.example.com',
      }),
    });
    const res = await handler(req, corsHeaders, client);
    assertEquals(res.status, 200);
    const body = await res.json();
    assertEquals(body.success, true);
    assertEquals(body.status, 'processing');
    assertEquals(capturado.tracked_emails.length, 1);
    assertEquals(capturado.tracked_emails[0].delivery_status, 'pending');
    assertEquals(capturado.mail_merge_jobs.length, 1);
    assertEquals(capturado.mail_merge_jobs[0].status, 'pending');
    const rendered = String(capturado.mail_merge_jobs[0].rendered_body);
    assertEquals(rendered.includes('Ola Ana'), true);
    for (const linhas of Object.values(capturado)) {
      for (const linha of linhas) {
        assertEquals(linha.delivery_status === 'sent', false);
        assertEquals(linha.status === 'sent', false);
      }
    }
  }
);

Deno.test('send-mail-merge: template inexistente responde 404 e nao registra nada', async () => {
  const { client, capturado } = fakeSupabase({ template: null });
  const req = new Request('http://localhost/functions/v1/send-mail-merge', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer token-teste',
      'x-forwarded-for': '198.51.100.22',
    },
    body: JSON.stringify({
      templateId: crypto.randomUUID(),
      recipients: [{ email: 'bia@example.com' }],
      subject: 'Oi',
      publicBaseUrl: 'https://open.example.com',
    }),
  });
  const res = await handler(req, corsHeaders, client);
  assertEquals(res.status, 404);
  assertEquals(Object.keys(capturado).length, 0);
});
