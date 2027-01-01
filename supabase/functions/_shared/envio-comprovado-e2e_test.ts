// Prova ponta a ponta: com o provedor recusando (ou ausente), nenhuma funcao
// de e-mail grava "enviado"; com aceite e id do provedor, grava o id.
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { fakeSupabase } from './fake-envio.ts';
import { handler as enviarLote } from '../send-batch-emails/index.ts';
import { handler as enviarMescla } from '../send-mail-merge/index.ts';
import { handler as simularRastreio } from '../simulate-tracking-e2e/index.ts';
import { handler as processarRelatorios } from '../process-scheduled-reports/index.ts';

const corsHeaders = { 'Access-Control-Allow-Origin': '*' };

const STATUS_QUE_NUNCA_E_ENVIADO = new Set(['sent', 'delivered', 'opened', 'clicked']);

function linhasEnviadasSemId(capturado: Record<string, Array<Record<string, unknown>>>) {
  const achados: string[] = [];
  for (const [tabela, linhas] of Object.entries(capturado)) {
    for (const linha of linhas) {
      const status = String(linha.delivery_status ?? linha.status ?? '');
      if (STATUS_QUE_NUNCA_E_ENVIADO.has(status)) {
        achados.push(`${tabela}:${status}`);
      }
      if (linha.sent_at) achados.push(`${tabela}:sent_at`);
    }
  }
  return achados;
}

async function comProvedorRecusando(
  responder: () => Response,
  fn: (chamadas: number[]) => Promise<void>
) {
  const original = globalThis.fetch;
  const chamadas: number[] = [];
  globalThis.fetch = (() => {
    chamadas.push(1);
    return Promise.resolve(responder());
  }) as unknown as typeof fetch;
  const chaveAntiga = Deno.env.get('RESEND_API_KEY');
  Deno.env.set('RESEND_API_KEY', 'chave-teste');
  try {
    await fn(chamadas);
  } finally {
    globalThis.fetch = original;
    if (chaveAntiga === undefined) Deno.env.delete('RESEND_API_KEY');
    else Deno.env.set('RESEND_API_KEY', chaveAntiga);
  }
}

function requisicao(caminho: string, corpo: unknown, ip: string): Request {
  return new Request(`http://localhost/functions/v1/${caminho}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer token-teste',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(corpo),
  });
}

Deno.test('ponta a ponta: provedor recusa => send-batch-emails nao grava enviado', async () => {
  await comProvedorRecusando(
    () => new Response(JSON.stringify({ message: 'recusado' }), { status: 422 }),
    async () => {
      const { client, capturado } = fakeSupabase();
      const res = await enviarLote(
        requisicao(
          'send-batch-emails',
          {
            emails: [{ to: 'a@example.com', subject: 'S', body: '<p>Oi</p>' }],
            publicBaseUrl: 'https://open.example.com',
          },
          '198.51.100.1'
        ),
        corsHeaders,
        client
      );
      assertEquals(res.status, 200);
      assertEquals(capturado.tracked_emails[0].delivery_status, 'pending');
      assertEquals(capturado.email_batches[0].status, 'processing');
      assertEquals(linhasEnviadasSemId(capturado), []);
    }
  );
});

Deno.test('ponta a ponta: provedor recusa => send-mail-merge nao grava enviado', async () => {
  await comProvedorRecusando(
    () => new Response(JSON.stringify({ message: 'recusado' }), { status: 422 }),
    async () => {
      const { client, capturado } = fakeSupabase({
        template: {
          id: 'tpl-1',
          user_id: 'u-teste',
          subject: 'Assunto',
          body: '<p>Oi</p>',
          status: 'active',
        },
      });
      await enviarMescla(
        requisicao(
          'send-mail-merge',
          {
            templateId: 'tpl-1',
            contacts: [{ email: 'a@example.com', name: 'A' }],
            publicBaseUrl: 'https://open.example.com',
          },
          '198.51.100.2'
        ),
        corsHeaders,
        client
      );
      assertEquals(linhasEnviadasSemId(capturado), []);
    }
  );
});

Deno.test('ponta a ponta: provedor recusa => simulate-tracking-e2e nao grava enviado', async () => {
  const gravados: Record<string, unknown>[] = [];
  const adminClient = {
    rpc: (fn: string) => Promise.resolve({ data: fn === 'has_role' ? true : null, error: null }),
    from: (tabela: string) => {
      let modo = 'select';
      let head = false;
      const api: Record<string, unknown> = {
        insert: (row: Record<string, unknown>) => {
          gravados.push(row);
          return Promise.resolve({ error: null });
        },
        select: (_c?: string, o?: { count?: string; head?: boolean }) => {
          modo = 'select';
          head = !!o?.head;
          return api;
        },
        delete: (o?: { count?: string }) => {
          modo = 'delete';
          head = !!o?.count;
          return api;
        },
        eq: (_col: string, _val: string) => {
          return api;
        },
        order: () => api,
      };
      api.then = (resolve: (v: unknown) => unknown) => {
        if (tabela === 'tracked_emails' && modo === 'select') {
          const row = gravados.at(-1);
          return Promise.resolve({
            data: row
              ? {
                  tracking_id: row.tracking_id,
                  recipient_email: row.recipient_email,
                }
              : null,
            error: null,
          }).then(resolve);
        }
        if (tabela === 'tracking_events') {
          if (modo === 'delete') {
            return Promise.resolve({ error: null, count: 0 }).then(resolve);
          }
          if (head) {
            return Promise.resolve({ count: 0, data: null, error: null }).then(resolve);
          }
          return Promise.resolve({ data: [], error: null }).then(resolve);
        }
        return Promise.resolve({ data: null, error: null }).then(resolve);
      };
      api.maybeSingle = () => Promise.resolve(adminClient.from(tabela));
      return api;
    },
  };
  const anonClient = {
    auth: {
      getUser: () =>
        Promise.resolve({
          data: { user: { id: 'u-admin', email: 'admin@ex.com' } },
          error: null,
        }),
    },
  };

  await comProvedorRecusando(
    () => new Response(JSON.stringify({ message: 'recusado' }), { status: 422 }),
    async () => {
      const res = await simularRastreio(
        requisicao(
          'simulate-tracking-e2e',
          {
            samples: 1,
            spread_ms: 500,
            include_dedup_test: false,
          },
          '198.51.100.3'
        ),
        {
          anonClient,
          adminClient,
          fetchImpl: () =>
            Promise.resolve(new Response(new Uint8Array([71, 73, 70]), { status: 200 })),
        }
      );
      assert([200, 502].includes(res.status), `status ${res.status}`);
      const track = gravados.find((r) => 'delivery_status' in r);
      assert(track, 'simulacao precisa gravar o tracked_email');
      assertEquals(track.delivery_status, 'pending');
      assertEquals(linhasEnviadasSemId({ tracked_emails: gravados }), []);
    }
  );
});

Deno.test('ponta a ponta: sem chave do provedor => funcoes nao gravam enviado', async () => {
  const chaveAntiga = Deno.env.get('RESEND_API_KEY');
  Deno.env.delete('RESEND_API_KEY');
  try {
    const lote = fakeSupabase();
    await enviarLote(
      requisicao(
        'send-batch-emails',
        {
          emails: [{ to: 'a@example.com', subject: 'S', body: '<p>Oi</p>' }],
          publicBaseUrl: 'https://open.example.com',
        },
        '198.51.100.4'
      ),
      corsHeaders,
      lote.client
    );
    assertEquals(linhasEnviadasSemId(lote.capturado), []);
  } finally {
    if (chaveAntiga !== undefined) Deno.env.set('RESEND_API_KEY', chaveAntiga);
  }
});

Deno.test(
  'ponta a ponta: relatorio aceito grava o id do provedor; recusado nao grava enviado',
  async () => {
    const capturado = {
      reports: [
        {
          id: 'rep-1',
          user_id: 'user-1',
          name: 'Relatorio',
          report_type: 'weekly',
          format: 'email',
          enabled: true,
          recipients: ['dest@exemplo.com'],
          metrics: ['emails_sent'],
          last_sent_at: null,
          next_send_at: '2026-01-01T00:00:00.000Z',
        },
      ],
      updates: [] as Record<string, unknown>[],
    };
    const cliente = {
      from(tabela: string) {
        if (tabela === 'internal_config') {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: () => Promise.resolve({ data: { value: 'tok' }, error: null }),
              }),
            }),
          };
        }
        let atualizando = false;
        const b: Record<string, unknown> = {
          select: () => b,
          insert: () => Promise.resolve({ error: null }),
          update(p: Record<string, unknown>) {
            if (tabela === 'scheduled_reports') {
              capturado.updates.push(p);
              atualizando = true;
            }
            return b;
          },
          eq: () => b,
          is: () => b,
          lte: () => b,
          then(resolver: (v: unknown) => void) {
            if (tabela === 'scheduled_reports') {
              if (atualizando) {
                atualizando = false;
                return Promise.resolve({ data: [{ id: 'rep-1' }], error: null }).then(resolver);
              }
              return Promise.resolve({ data: capturado.reports, error: null }).then(resolver);
            }
            return Promise.resolve({ data: null, error: null }).then(resolver);
          },
        };
        return b;
      },
      rpc: () =>
        Promise.resolve({
          data: [
            {
              total_emails: 1,
              total_opens: 0,
              total_clicks: 0,
              total_bounces: 0,
              open_rate: 0,
              click_rate: 0,
              bounce_rate: 0,
            },
          ],
          error: null,
        }),
    };
    const pedido = new Request('http://localhost/process-scheduled-reports', {
      method: 'POST',
      headers: { 'x-cron-secret': 'tok' },
    });

    await comProvedorRecusando(
      () => new Response(JSON.stringify({ message: 'recusado' }), { status: 422 }),
      async () => {
        await processarRelatorios(pedido, cliente as never);
        const comEnviado = capturado.updates.filter(
          (u) => u.last_sent_at || u.last_provider_message_id
        );
        assertEquals(comEnviado, []);
      }
    );

    capturado.updates.length = 0;
    await comProvedorRecusando(
      () => new Response(JSON.stringify({ id: 're_ok' }), { status: 200 }),
      async () => {
        await processarRelatorios(pedido, cliente as never);
        const gravado = capturado.updates.find((u) => u.last_provider_message_id);
        assert(gravado, 'sucesso precisa gravar o id do provedor');
        assertEquals(gravado.last_provider_message_id, 're_ok');
      }
    );
  }
);
