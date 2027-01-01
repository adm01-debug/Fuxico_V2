import { assertEquals, assert } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { dispatchTest, handler, type ABTestRow } from './index.ts';
import { MOTIVO_SEM_ENVIO } from '../_shared/email-envio.ts';
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

interface Captured {
  contacts: Record<string, unknown>[];
  inserted: Record<string, unknown>[];
  insertError: { message: string; code?: string } | null;
  calls: string[];
  config: Record<string, unknown>;
  tests: ABTestRow[];
  testsError: { message: string } | null;
}

function createAdmin(c: Captured): SupabaseClient<any> {
  return {
    rpc(name: string, args?: Record<string, unknown>) {
      c.calls.push(`rpc:${name}:${JSON.stringify(args ?? {})}`);
      if (name === 'internal_get_config')
        return Promise.resolve({ data: c.config[String(args?._key)], error: null });
      return Promise.resolve({ data: null, error: null });
    },
    from(table: string) {
      c.calls.push(`from:${table}`);
      if (table === 'scheduled_emails') {
        return {
          insert(rows: Record<string, unknown>[]) {
            c.inserted.push(...rows);
            return Promise.resolve({ error: c.insertError });
          },
        };
      }
      const builder: Record<string, unknown> = {
        select() {
          return builder;
        },
        eq() {
          return builder;
        },
        gte() {
          return builder;
        },
        in() {
          return builder;
        },
        is() {
          return builder;
        },
        limit() {
          return builder;
        },
        then(resolve: (v: unknown) => void) {
          const result =
            table === 'ab_tests'
              ? { data: c.tests, error: c.testsError }
              : { data: c.contacts, error: null };
          return Promise.resolve(result).then(resolve);
        },
      };
      return builder;
    },
  } as unknown as SupabaseClient<any>;
}

function baseTest(over: Partial<ABTestRow> = {}): ABTestRow {
  return {
    id: 'test-1',
    user_id: 'user-1',
    variant_a_subject: 'Assunto A',
    variant_b_subject: 'Assunto B',
    variant_a_body: 'Corpo A',
    variant_b_body: null,
    segment_filters: null,
    holdout_percent: 0,
    min_sample_size: 10,
    recipient_email: null,
    variant_a_sends: 0,
    variant_b_sends: 0,
    ...over,
  };
}

function baseCapture(over: Partial<Captured> = {}): Captured {
  return {
    contacts: [],
    inserted: [],
    insertError: null,
    calls: [],
    config: { ab_dispatch_cron_token: 'tok-secreto' },
    tests: [],
    testsError: null,
    ...over,
  };
}

Deno.test('dispatchTest: audiencia vazia nao enfileira nada e informa o motivo', async () => {
  const c = baseCapture();
  const admin = createAdmin(c);
  const r = await dispatchTest(admin, baseTest());
  assertEquals(r.queued, 0);
  assertEquals(r.holdout, 0);
  assertEquals(r.sent, 0);
  assertEquals(r.skipped, 'empty_audience');
  assertEquals(r.motivo_nao_enviado, MOTIVO_SEM_ENVIO);
  assertEquals(c.inserted.length, 0);
  assert(
    !c.calls.some((x) => x.startsWith('rpc:increment_ab_metrics')),
    'nenhum contador de envio pode ser incrementado'
  );
});

Deno.test(
  'dispatchTest: contatos validos entram como pending, sem marcar enviado e sem contador de envio',
  async () => {
    const c = baseCapture({
      contacts: [
        {
          email: 'Ana@Exemplo.com ',
          engagement_score: 80,
          score_level: 'alto',
          last_interaction_at: null,
        },
        {
          email: 'sem-arroba',
          engagement_score: 80,
          score_level: 'alto',
          last_interaction_at: null,
        },
        {
          email: 'bruno@exemplo.com',
          engagement_score: 70,
          score_level: 'alto',
          last_interaction_at: null,
        },
      ],
    });
    const admin = createAdmin(c);
    const r = await dispatchTest(admin, baseTest({ holdout_percent: 0 }));
    assertEquals(r.queued, 2);
    assertEquals(r.sent, 0);
    assertEquals(r.holdout, 0);
    assertEquals(r.motivo_nao_enviado, MOTIVO_SEM_ENVIO);
    assertEquals((r.variant_a_queued as number) + (r.variant_b_queued as number), r.queued);
    assertEquals(c.inserted.length, 2);
    const emails = c.inserted.map((x) => x.recipient_email).sort();
    assertEquals(emails, ['ana@exemplo.com', 'bruno@exemplo.com']);
    for (const row of c.inserted) {
      assertEquals(row.status, 'pending');
      assertEquals(row.sent_at, undefined);
      assert(typeof row.tracking_id === 'string' && row.tracking_id.length > 0);
      assert((row.subject as string).length > 0);
      assert(typeof row.body === 'string');
      assert((row.metadata as Record<string, unknown>).ab_test_id === 'test-1');
    }
    assert(
      !c.calls.some((x) => x.startsWith('rpc:increment_ab_metrics')),
      'contador de envios do teste nao pode subir sem envio'
    );
  }
);

Deno.test('dispatchTest: holdout de 100% nao enfileira ninguem', async () => {
  const c = baseCapture({
    contacts: [
      {
        email: 'a@exemplo.com',
        engagement_score: 80,
        score_level: 'alto',
        last_interaction_at: null,
      },
      {
        email: 'b@exemplo.com',
        engagement_score: 80,
        score_level: 'alto',
        last_interaction_at: null,
      },
    ],
  });
  const r = await dispatchTest(createAdmin(c), baseTest({ holdout_percent: 100 }));
  assertEquals(r.queued, 0);
  assertEquals(r.holdout, 2);
  assertEquals(r.sent, 0);
  assertEquals(c.inserted.length, 0);
});

Deno.test('dispatchTest: erro de exclusao de duplicado e ignorado sem marcar enviado', async () => {
  const c = baseCapture({
    contacts: [
      {
        email: 'a@exemplo.com',
        engagement_score: 80,
        score_level: 'alto',
        last_interaction_at: null,
      },
    ],
    insertError: {
      message:
        'conflicting key value violates exclusion constraint scheduled_emails_no_duplicate_pending',
      code: '23P01',
    },
  });
  const r = await dispatchTest(createAdmin(c), baseTest());
  assertEquals(r.queued, 1);
  assertEquals(r.sent, 0);
});

Deno.test('dispatchTest: outro erro de gravacao propaga e nao marca enviado', async () => {
  const c = baseCapture({
    contacts: [
      {
        email: 'a@exemplo.com',
        engagement_score: 80,
        score_level: 'alto',
        last_interaction_at: null,
      },
    ],
    insertError: { message: 'permission denied' },
  });
  let falhou = false;
  try {
    await dispatchTest(createAdmin(c), baseTest());
  } catch (_e) {
    falhou = true;
  }
  assert(falhou);
});

Deno.test(
  'handler: token do cron ausente ou errado responde 403 e nao consulta testes',
  async () => {
    for (const token of [null, 'errado']) {
      const c = baseCapture();
      const headers: Record<string, string> = {};
      if (token) headers['x-cron-token'] = token;
      const res = await handler(
        new Request('https://local/ab-test-dispatch', { method: 'POST', headers }),
        createAdmin(c)
      );
      assertEquals(res.status, 403);
      assert(!c.calls.some((x) => x === 'from:ab_tests'));
    }
  }
);

Deno.test('handler: token valido processa testes e responde sent 0', async () => {
  const c = baseCapture({
    contacts: [
      {
        email: 'a@exemplo.com',
        engagement_score: 80,
        score_level: 'alto',
        last_interaction_at: null,
      },
    ],
    tests: [baseTest()],
  });
  const res = await handler(
    new Request('https://local/ab-test-dispatch', {
      method: 'POST',
      headers: { 'x-cron-token': 'tok-secreto' },
    }),
    createAdmin(c)
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.ok, true);
  assertEquals(body.processed, 1);
  assertEquals(body.sent, 0);
  assertEquals(body.results[0].test_id, 'test-1');
  assertEquals(body.results[0].sent, 0);
  assertEquals(body.results[0].queued, 1);
  assertEquals(c.inserted.length, 1);
  assertEquals(c.inserted[0].status, 'pending');
});
