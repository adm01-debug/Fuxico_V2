import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import { handler } from "./index.ts";

interface Evento {
  id: string;
  ip_address: string;
  user_agent: string;
  is_self_open: boolean;
  created_at: string;
}

interface Cenario {
  hasRole?: boolean;
  user?: { id: string; email: string } | null;
  userError?: { message: string } | null;
  insertError?: string | null;
  eventos?: Evento[];
}

function criarCenario(c: Cenario = {}) {
  const inserted: Record<string, unknown>[] = [];
  const fetches: Array<{ url: string; headers: Record<string, string> }> = [];
  const deletes: Array<{ tabela: string; trackingId: string }> = [];
  const rpcs: Array<{ fn: string; args: Record<string, unknown> }> = [];
  const eventos = c.eventos ?? [];

  // Builder encadeável mínimo que se comporta como o awaitable do postgrest
  const builder = (resultado: () => unknown) => {
    const b: Record<string, unknown> = {};
    const encadeaveis = [
      "eq",
      "order",
      "select",
      "insert",
      "delete",
      "update",
      "limit",
    ];
    for (const m of encadeaveis) {
      b[m] = (..._args: unknown[]) => {
        if (m === "delete") {
          return builder(() => resultado());
        }
        return b;
      };
    }
    b.maybeSingle = () => Promise.resolve(resultado());
    b.single = () => Promise.resolve(resultado());
    b.then = (
      resolve: (v: unknown) => unknown,
      reject?: (e: unknown) => unknown,
    ) => Promise.resolve(resultado()).then(resolve, reject);
    return b;
  };

  const adminClient = {
    rpc: (fn: string, args: Record<string, unknown>) => {
      rpcs.push({ fn, args });
      if (fn === "has_role") {
        return Promise.resolve({ data: c.hasRole ?? true, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
    from: (tabela: string) => {
      let modo: "select" | "delete" | "insert" = "select";
      let filtroTrackingId = "";
      let filtroIp = "";
      let head = false;
      const api: Record<string, unknown> = {
        insert: (row: Record<string, unknown>) => {
          inserted.push(row);
          return Promise.resolve({
            error: c.insertError ? { message: c.insertError } : null,
          });
        },
        select: (_cols?: string, opts?: { count?: string; head?: boolean }) => {
          modo = "select";
          head = !!opts?.head;
          return api;
        },
        delete: (opts?: { count?: string }) => {
          modo = "delete";
          head = !!opts?.count;
          return api;
        },
        eq: (col: string, val: string) => {
          if (col === "tracking_id") filtroTrackingId = val;
          if (col === "ip_address") filtroIp = val;
          return api;
        },
        order: () => api,
      };
      api.then = (resolve: (v: unknown) => unknown) => {
        if (tabela === "tracked_emails" && modo === "select") {
          const row = inserted.at(-1);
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
        if (tabela === "tracking_events" && modo === "delete") {
          deletes.push({ tabela, trackingId: filtroTrackingId });
          return Promise.resolve({ error: null, count: eventos.length }).then(
            resolve,
          );
        }
        if (tabela === "tracking_events" && modo === "select") {
          const filtrados = eventos.filter((
            e,
          ) => (!filtroIp || e.ip_address === filtroIp));
          if (head) {
            return Promise.resolve({
              count: filtrados.length,
              data: null,
              error: null,
            }).then(resolve);
          }
          return Promise.resolve({ data: filtrados, error: null }).then(
            resolve,
          );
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
          data: {
            user: c.user === undefined
              ? { id: "u-admin", email: "admin@ex.com" }
              : c.user,
          },
          error: c.userError ?? null,
        }),
    },
  };

  const fetchImpl = (url: string | URL | Request, init?: RequestInit) => {
    fetches.push({
      url: String(url),
      headers: (init?.headers ?? {}) as Record<string, string>,
    });
    return Promise.resolve(
      new Response(new Uint8Array([71, 73, 70]), { status: 200 }),
    );
  };

  return {
    adminClient,
    anonClient,
    fetchImpl,
    inserted,
    fetches,
    deletes,
    rpcs,
  };
}

function req(
  body: unknown,
  opts: { auth?: string | null; method?: string } = {},
) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
  };
  const auth = opts.auth === undefined ? "Bearer token-teste" : opts.auth;
  if (auth) headers["Authorization"] = auth;
  return new Request("http://localhost/simulate-tracking-e2e", {
    method: opts.method ?? "POST",
    headers,
    body: opts.method === "GET" ? undefined : JSON.stringify(body),
  });
}

Deno.test("simulacao: 1 amostra realista — grava tracked_email como pending, nunca enviado, e PASS", async () => {
  const eventos: Evento[] = [];
  const c = criarCenario({ eventos });
  // Cada disparo ao pixel gera um evento de abertura no banco simulado
  const fetchBase = c.fetchImpl;
  const fetchImpl = (url: string | URL | Request, init?: RequestInit) => {
    const headers = (init?.headers ?? {}) as Record<string, string>;
    eventos.push({
      id: `ev-${eventos.length + 1}`,
      ip_address: headers["x-forwarded-for"],
      user_agent: headers["user-agent"],
      is_self_open: false,
      created_at: new Date().toISOString(),
    });
    return fetchBase(url, init);
  };

  const res = await handler(
    req({ samples: 1, spread_ms: 500, include_dedup_test: false }),
    {
      anonClient: c.anonClient as never,
      adminClient: c.adminClient as never,
      fetchImpl: fetchImpl as typeof fetch,
    },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.ok, true);
  assertEquals(body.verdict, "PASS");
  assertEquals(body.tracking.opens_recorded, 1);
  assertEquals(body.tracking.expected_opens, 1);
  assertEquals(body.http.requests_sent, 1);
  assertEquals(c.fetches.length, 1);
  assertEquals(body.stats_check.tracked_email_visible, true);

  assertEquals(c.inserted.length, 1);
  assertEquals(c.inserted[0].delivery_status, "pending");
  assert(c.inserted[0].delivery_status !== "sent");
  assert(c.inserted[0].delivery_status !== "delivered");
  assertEquals(
    (c.inserted[0].metadata as Record<string, unknown>).simulation,
    true,
  );
  assert(
    String(c.inserted[0].recipient_email).endsWith("@e2e.fuxico.internal"),
  );
});

Deno.test("simulacao: teste de dedup repete o primeiro IP e nao cria evento extra", async () => {
  const eventos: Evento[] = [];
  const c = criarCenario({ eventos });
  const fetchBase = c.fetchImpl;
  const fetchImpl = (url: string | URL | Request, init?: RequestInit) => {
    const headers = (init?.headers ?? {}) as Record<string, string>;
    const ip = headers["x-forwarded-for"];
    // Dedup: o mesmo IP nao gera novo evento
    if (!eventos.some((e) => e.ip_address === ip)) {
      eventos.push({
        id: `ev-${eventos.length + 1}`,
        ip_address: ip,
        user_agent: headers["user-agent"],
        is_self_open: false,
        created_at: new Date().toISOString(),
      });
    }
    return fetchBase(url, init);
  };

  const res = await handler(
    req({ samples: 1, spread_ms: 500, include_dedup_test: true }),
    {
      anonClient: c.anonClient as never,
      adminClient: c.adminClient as never,
      fetchImpl: fetchImpl as typeof fetch,
    },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.dedup.attempted, true);
  assertEquals(body.dedup.extra_events_created, 0);
  assertEquals(c.fetches.length, 2); // 1 amostra + 1 repeticao do dedup
  assertEquals(body.verdict, "PASS");
  assertEquals(c.inserted.length, 1);
  assertEquals(c.inserted[0].delivery_status, "pending");
  assert(c.inserted[0].delivery_status !== "sent");
});

Deno.test("simulacao: nao-admin recebe 403, nada e gravado e evento de seguranca e registrado", async () => {
  const c = criarCenario({ hasRole: false });
  const res = await handler(
    req({ samples: 1, include_dedup_test: false }),
    {
      anonClient: c.anonClient as never,
      adminClient: c.adminClient as never,
      fetchImpl: c.fetchImpl as typeof fetch,
    },
  );
  assertEquals(res.status, 403);
  assertEquals(await res.json(), { error: "forbidden" });
  assertEquals(c.inserted.length, 0);
  assertEquals(c.fetches.length, 0);
  assert(c.rpcs.some((r) => r.fn === "has_role"));
  const seguranca = c.rpcs.find((r) => r.fn === "log_security_event");
  assert(seguranca);
  assertEquals(seguranca.args._event_type, "simulate_tracking_forbidden");
});

Deno.test("simulacao: sem cabecalho Authorization recebe 401 e nao grava nem chama pixel", async () => {
  const c = criarCenario();
  const res = await handler(
    req({ samples: 1 }, { auth: null }),
    {
      anonClient: c.anonClient as never,
      adminClient: c.adminClient as never,
      fetchImpl: c.fetchImpl as typeof fetch,
    },
  );
  assertEquals(res.status, 401);
  assertEquals(await res.json(), { error: "missing_authorization" });
  assertEquals(c.inserted.length, 0);
  assertEquals(c.fetches.length, 0);
});

Deno.test("simulacao: token invalido recebe 401 invalid_token", async () => {
  const c = criarCenario({ user: null, userError: { message: "invalid jwt" } });
  const res = await handler(
    req({ samples: 1 }),
    {
      anonClient: c.anonClient as never,
      adminClient: c.adminClient as never,
      fetchImpl: c.fetchImpl as typeof fetch,
    },
  );
  assertEquals(res.status, 401);
  assertEquals(await res.json(), { error: "invalid_token" });
  assertEquals(c.inserted.length, 0);
  assertEquals(c.fetches.length, 0);
});

Deno.test("simulacao: falha ao inserir tracked_email responde 500 insert_failed e nao dispara pixel", async () => {
  const c = criarCenario({ insertError: "boom" });
  const res = await handler(
    req({ samples: 1, include_dedup_test: false }),
    {
      anonClient: c.anonClient as never,
      adminClient: c.adminClient as never,
      fetchImpl: c.fetchImpl as typeof fetch,
    },
  );
  assertEquals(res.status, 500);
  const body = await res.json();
  assertEquals(body.error, "insert_failed");
  assertEquals(body.details, "boom");
  assertEquals(c.fetches.length, 0);
  assertEquals(c.inserted.length, 1);
  assertEquals(c.inserted[0].delivery_status, "pending");
});

Deno.test("simulacao: cleanup apaga tracking_events e tracked_emails do run e registra auditoria", async () => {
  const eventos: Evento[] = [];
  const c = criarCenario({ eventos });
  const fetchBase = c.fetchImpl;
  const fetchImpl = (url: string | URL | Request, init?: RequestInit) => {
    const headers = (init?.headers ?? {}) as Record<string, string>;
    eventos.push({
      id: `ev-${eventos.length + 1}`,
      ip_address: headers["x-forwarded-for"],
      user_agent: headers["user-agent"],
      is_self_open: false,
      created_at: new Date().toISOString(),
    });
    return fetchBase(url, init);
  };
  const res = await handler(
    req({
      samples: 1,
      spread_ms: 500,
      include_dedup_test: false,
      cleanup: true,
    }),
    {
      anonClient: c.anonClient as never,
      adminClient: c.adminClient as never,
      fetchImpl: fetchImpl as typeof fetch,
    },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assert(body.cleanup !== null);
  assertEquals(body.cleanup.events_deleted, 1);
  assertEquals(c.deletes.length, 1);
  assertEquals(c.deletes[0].tabela, "tracking_events");
  assertEquals(c.inserted.length, 1);
  assertEquals(c.inserted[0].delivery_status, "pending");
  assert(
    c.rpcs.some((r) =>
      r.fn === "log_security_event" &&
      r.args._event_type === "simulate_tracking_run"
    ),
  );
});

Deno.test("simulacao: metodo diferente de POST recebe 405", async () => {
  const c = criarCenario();
  const res = await handler(
    req({}, { method: "GET" }),
    {
      anonClient: c.anonClient as never,
      adminClient: c.adminClient as never,
      fetchImpl: c.fetchImpl as typeof fetch,
    },
  );
  assertEquals(res.status, 405);
  assertEquals(await res.json(), { error: "method_not_allowed" });
  assertEquals(c.inserted.length, 0);
});
