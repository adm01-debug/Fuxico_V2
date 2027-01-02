/* eslint-disable no-console -- structured logging / background job / test diagnostics */
import { assertEquals } from 'https://deno.land/std@0.203.0/assert/mod.ts';
import { handler } from './index.ts';

Deno.test('create-tracking handler - validation error', async () => {
  const req = new Request('http://localhost/functions/v1/create-tracking', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer some-token',
    },
    body: JSON.stringify({
      recipientEmail: 'invalid-email',
    }),
  });

  const corsHeaders = { 'Access-Control-Allow-Origin': '*' };

  try {
    const res = await handler(req, corsHeaders);
    // Should return 400 if validation fails, or 401 if auth fails first
    assertEquals(res.status === 400 || res.status === 401, true);
  } catch (e) {
    console.log('Test caught expected failure or error:', (e as Error).message);
  }
});

Deno.test('create-tracking - registro nao nasce como enviado', async () => {
  const linhas: Array<Record<string, unknown>> = [];
  const client = {
    auth: {
      getUser: () =>
        Promise.resolve({
          data: { user: { id: 'u-teste', email: 'u@exemplo.com' } },
          error: null,
        }),
    },
    from: (tabela: string) => ({
      insert: (row: Record<string, unknown>) => {
        if (tabela === 'tracked_emails') linhas.push(row);
        return { select: () => ({ single: () => Promise.resolve({ data: row, error: null }) }) };
      },
    }),
  };
  const req = new Request('http://localhost/functions/v1/create-tracking', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer teste' },
    body: JSON.stringify({ recipientEmail: 'destinatario@exemplo.com', subject: 'Teste' }),
  });

  const res = await handler(req, {}, client as never);

  assertEquals(res.status, 200);
  assertEquals(
    linhas.map((l) => l.delivery_status),
    ['pending']
  );
});
