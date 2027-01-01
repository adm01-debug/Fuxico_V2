import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import { handler } from "./index.ts";
import { MOTIVO_SEM_ENVIO } from "../_shared/email-envio.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const CRON_TOKEN = "tok-cron-relatorios";

interface Captured {
  reports: Record<string, unknown>[];
  updates: Record<string, unknown>[];
  updateResult: {
    data: Record<string, unknown>[] | null;
    error: { message: string } | null;
  };
  notified: Record<string, unknown>[];
  fetchCalls: number;
}

function report(over: Record<string, unknown> = {}) {
  return {
    id: "rep-1",
    user_id: "user-1",
    name: "Relatorio semanal",
    report_type: "weekly",
    format: "email",
    enabled: true,
    recipients: ["dest@exemplo.com"],
    metrics: ["emails_sent", "opens"],
    last_sent_at: null,
    next_send_at: "2026-01-01T00:00:00.000Z",
    ...over,
  };
}

function createAdmin(c: Captured): SupabaseClient<any> {
  const from = (table: string) => {
    if (table === "internal_config") {
      return {
        select() {
          return {
            eq() {
              return {
                maybeSingle: () =>
                  Promise.resolve({ data: { value: CRON_TOKEN }, error: null }),
              };
            },
          };
        },
      };
    }
    let isUpdate = false;
    const builder: Record<string, unknown> = {
      select() {
        return builder;
      },
      insert(rows: Record<string, unknown>[]) {
        if (table === "notification_history") {
          c.notified.push(...(Array.isArray(rows) ? rows : [rows]));
        }
        return Promise.resolve({ error: null });
      },
      update(payload: Record<string, unknown>) {
        if (table === "scheduled_reports") {
          c.updates.push(payload);
          isUpdate = true;
        }
        return builder;
      },
      eq() {
        return builder;
      },
      is() {
        return builder;
      },
      lte() {
        return builder;
      },
      then(resolve: (v: unknown) => void) {
        if (table === "scheduled_reports") {
          if (isUpdate) {
            isUpdate = false;
            return Promise.resolve(c.updateResult).then(resolve);
          }
          return Promise.resolve({ data: c.reports, error: null }).then(
            resolve,
          );
        }
        return Promise.resolve({ data: null, error: null }).then(resolve);
      },
    };
    return builder;
  };
  return {
    from,
    rpc: () =>
      Promise.resolve({
        data: [
          {
            total_emails: 10,
            total_opens: 4,
            total_clicks: 1,
            total_bounces: 0,
            open_rate: 40,
            click_rate: 10,
            bounce_rate: 0,
          },
        ],
        error: null,
      }),
  } as unknown as SupabaseClient<any>;
}

function cronRequest(token = CRON_TOKEN): Request {
  return new Request("http://localhost/process-scheduled-reports", {
    method: "POST",
    headers: { "x-cron-secret": token },
  });
}

async function withFetch(
  responder: (url: string, init: RequestInit) => Promise<Response>,
  fn: (calls: { url: string; init: RequestInit }[]) => Promise<void>,
) {
  const original = globalThis.fetch;
  const calls: { url: string; init: RequestInit }[] = [];
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init: init ?? {} });
    return responder(String(input), init ?? {});
  }) as typeof fetch;
  const oldKey = Deno.env.get("RESEND_API_KEY");
  Deno.env.set("RESEND_API_KEY", "chave-teste");
  try {
    await fn(calls);
  } finally {
    globalThis.fetch = original;
    if (oldKey === undefined) Deno.env.delete("RESEND_API_KEY");
    else Deno.env.set("RESEND_API_KEY", oldKey);
  }
}

function baseCapture(over: Partial<Captured> = {}): Captured {
  return {
    reports: [report()],
    updates: [],
    updateResult: { data: [{ id: "rep-1" }], error: null },
    notified: [],
    fetchCalls: 0,
    ...over,
  };
}

Deno.test(
  "relatorio: provedor aceita com id grava enviado, id, data, proximo envio e notifica",
  async () => {
    const c = baseCapture();
    await withFetch(
      async () =>
        new Response(JSON.stringify({ id: "re_abc123" }), { status: 200 }),
      async (calls) => {
        const res = await handler(cronRequest(), createAdmin(c));
        assertEquals(res.status, 200);
        const body = await res.json();
        assertEquals(body.processed, 1);
        assertEquals(
          body.results[0].status,
          "sent",
          JSON.stringify(body.results[0]),
        );
        assertEquals(body.results[0].sent, 1);
        assertEquals(body.results[0].not_sent, 0);
        assertEquals(body.results[0].provider_message_id, "re_abc123");
        assertEquals(calls.length, 1);
        assertEquals(calls[0].url, "https://api.resend.com/emails");
        assertEquals(calls[0].init.method, "POST");
        assertEquals(c.updates.length, 1);
        assertEquals(c.updates[0].last_provider_message_id, "re_abc123");
        assert(
          typeof c.updates[0].last_sent_at === "string" &&
            !Number.isNaN(Date.parse(c.updates[0].last_sent_at as string)),
        );
        assert(c.updates[0].next_send_at);
        assertEquals(c.notified.length, 1);
        assertEquals(c.notified[0].type, "report_sent");
      },
    );
  },
);

Deno.test("relatorio: provedor recusa (422) nao grava enviado nem data nem notifica", async () => {
  const c = baseCapture();
  await withFetch(
    async () =>
      new Response(JSON.stringify({ message: "invalid" }), { status: 422 }),
    async () => {
      const res = await handler(cronRequest(), createAdmin(c));
      assertEquals(res.status, 200);
      const body = await res.json();
      assertEquals(body.results[0].status, "not_sent");
      assertEquals(body.results[0].sent, 0);
      assertEquals(body.results[0].not_sent, 1);
      assertEquals(body.results[0].motivo, MOTIVO_SEM_ENVIO.RECUSA);
      assertEquals(c.updates.length, 0);
      assertEquals(c.notified.length, 0);
    },
  );
});

Deno.test("relatorio: provedor responde sem id nao grava enviado", async () => {
  const c = baseCapture();
  await withFetch(
    async () => new Response(JSON.stringify({ id: "" }), { status: 200 }),
    async () => {
      const res = await handler(cronRequest(), createAdmin(c));
      const body = await res.json();
      assertEquals(body.results[0].status, "not_sent");
      assertEquals(body.results[0].motivo, MOTIVO_SEM_ENVIO.ID_VAZIO);
      assertEquals(c.updates.length, 0);
      assertEquals(c.notified.length, 0);
    },
  );
});

Deno.test("relatorio: tempo esgotado do provedor nao grava enviado", async () => {
  const c = baseCapture();
  await withFetch(
    async () => {
      throw new DOMException("abortado", "TimeoutError");
    },
    async () => {
      const res = await handler(cronRequest(), createAdmin(c));
      const body = await res.json();
      assertEquals(body.results[0].status, "not_sent");
      assertEquals(body.results[0].motivo, MOTIVO_SEM_ENVIO.TIMEOUT);
      assertEquals(c.updates.length, 0);
      assertEquals(c.notified.length, 0);
    },
  );
});

Deno.test(
  "relatorio: dois destinatarios, provedor aceita so um => parcial, contador = 1 enviado",
  async () => {
    const c = baseCapture({
      reports: [report({ recipients: ["a@exemplo.com", "b@exemplo.com"] })],
    });
    let n = 0;
    await withFetch(
      async () => {
        n++;
        return n === 1
          ? new Response(JSON.stringify({ id: "re_1" }), { status: 200 })
          : new Response(JSON.stringify({ message: "recusado" }), {
            status: 422,
          });
      },
      async () => {
        const res = await handler(cronRequest(), createAdmin(c));
        const body = await res.json();
        assertEquals(
          body.results[0].status,
          "partial",
          JSON.stringify(body.results[0]),
        );
        assertEquals(body.results[0].sent, 1);
        assertEquals(body.results[0].not_sent, 1);
        assertEquals(body.results[0].provider_message_id, "re_1");
        assertEquals(c.updates[0].last_provider_message_id, "re_1");
      },
    );
  },
);

Deno.test(
  "relatorio: linha ja gravada por outro processamento => skipped_duplicate, sem nova notificacao",
  async () => {
    const c = baseCapture({ updateResult: { data: [], error: null } });
    await withFetch(
      async () => new Response(JSON.stringify({ id: "re_2" }), { status: 200 }),
      async () => {
        const res = await handler(cronRequest(), createAdmin(c));
        const body = await res.json();
        assertEquals(body.results[0].status, "skipped_duplicate");
        assertEquals(body.results[0].sent, 0);
        assertEquals(c.notified.length, 0);
      },
    );
  },
);

Deno.test("relatorio: sem lista de destinatarios => nenhum envio, contador 0", async () => {
  const c = baseCapture({ reports: [report({ recipients: [] })] });
  await withFetch(
    async () => new Response(JSON.stringify({ id: "re_x" }), { status: 200 }),
    async (calls) => {
      const res = await handler(cronRequest(), createAdmin(c));
      const body = await res.json();
      assertEquals(body.results[0].status, "not_sent");
      assertEquals(body.results[0].motivo, MOTIVO_SEM_ENVIO.SEM_DESTINATARIO);
      assertEquals(calls.length, 0);
      assertEquals(c.updates.length, 0);
    },
  );
});

Deno.test("relatorio: formato que nao e e-mail nao chama provedor", async () => {
  const c = baseCapture({ reports: [report({ format: "pdf" })] });
  await withFetch(
    async () => new Response(JSON.stringify({ id: "re_x" }), { status: 200 }),
    async (calls) => {
      const res = await handler(cronRequest(), createAdmin(c));
      const body = await res.json();
      assertEquals(body.results[0].motivo, MOTIVO_SEM_ENVIO.FORMATO_NAO_EMAIL);
      assertEquals(calls.length, 0);
    },
  );
});

Deno.test("relatorio: sem chave do provedor => nao enviado com motivo, nada gravado", async () => {
  const c = baseCapture();
  const oldKey = Deno.env.get("RESEND_API_KEY");
  Deno.env.delete("RESEND_API_KEY");
  try {
    const res = await handler(cronRequest(), createAdmin(c));
    const body = await res.json();
    assertEquals(body.results[0].status, "not_sent");
    assertEquals(body.results[0].motivo, MOTIVO_SEM_ENVIO.SEM_CHAVE);
    assertEquals(c.updates.length, 0);
  } finally {
    if (oldKey !== undefined) Deno.env.set("RESEND_API_KEY", oldKey);
  }
});

Deno.test(
  "relatorio: token do cron ausente ou errado responde 401 e nao consulta relatorios",
  async () => {
    const c = baseCapture();
    const res = await handler(cronRequest("errado"), createAdmin(c));
    assertEquals(res.status, 401);
    const body = await res.json();
    assertEquals(body.error, "Unauthorized");
  },
);

Deno.test("relatorio: provedor responde 500 (indisponivel) nao grava enviado nem notifica", async () => {
  const c = baseCapture();
  await withFetch(
    async () =>
      new Response(JSON.stringify({ message: "erro interno" }), {
        status: 500,
      }),
    async () => {
      const res = await handler(cronRequest(), createAdmin(c));
      assertEquals(res.status, 200);
      const body = await res.json();
      assertEquals(body.results[0].status, "not_sent");
      assertEquals(body.results[0].sent, 0);
      assertEquals(body.results[0].not_sent, 1);
      assertEquals(body.results[0].motivo, MOTIVO_SEM_ENVIO.RECUSA);
      assertEquals(c.updates.length, 0);
      assertEquals(c.notified.length, 0);
    },
  );
});

Deno.test("relatorio: falha de conexao com o provedor nao grava enviado nem notifica", async () => {
  const c = baseCapture();
  await withFetch(
    async () => {
      throw new TypeError("connection refused");
    },
    async () => {
      const res = await handler(cronRequest(), createAdmin(c));
      assertEquals(res.status, 200);
      const body = await res.json();
      assertEquals(body.results[0].status, "not_sent");
      assertEquals(body.results[0].sent, 0);
      assertEquals(body.results[0].not_sent, 1);
      assertEquals(body.results[0].motivo, MOTIVO_SEM_ENVIO.ERRO_PROVEDOR);
      assertEquals(c.updates.length, 0);
      assertEquals(c.notified.length, 0);
    },
  );
});
