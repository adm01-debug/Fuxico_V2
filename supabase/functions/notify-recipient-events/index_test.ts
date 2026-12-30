import { assertEquals } from 'https://deno.land/std@0.203.0/assert/mod.ts';
import { handler } from './index.ts';

const cors = { 'Access-Control-Allow-Origin': '*' };

function post(body: unknown): Request {
  return new Request('http://localhost/notify-recipient-events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

Deno.test('notify-recipient-events - rejeita metodo diferente de POST', async () => {
  const res = await handler(new Request('http://localhost/', { method: 'GET' }), cors);
  assertEquals(res.status, 405);
});

Deno.test('notify-recipient-events - rejeita corpo invalido', async () => {
  const res = await handler(
    new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'nao-e-json',
    }),
    cors,
  );
  assertEquals(res.status, 400);
  const body = await res.json();
  assertEquals(body.error, 'INVALID_JSON');
});

Deno.test('notify-recipient-events - rejeita evento fora da lista permitida', async () => {
  const res = await handler(post({ event_type: 'sent', tracking_id: 'abc' }), cors);
  assertEquals(res.status, 400);
  const body = await res.json();
  assertEquals(body.error, 'INVALID_EVENT_TYPE');
});

Deno.test('notify-recipient-events - exige tracking_id', async () => {
  const res = await handler(post({ event_type: 'open' }), cors);
  assertEquals(res.status, 400);
  const body = await res.json();
  assertEquals(body.error, 'MISSING_TRACKING_ID');
});
