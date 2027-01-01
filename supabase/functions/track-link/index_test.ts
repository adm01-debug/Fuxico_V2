import { assertEquals, assert } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { handler } from "./index.ts";

const CORS = { "Access-Control-Allow-Origin": "*" };
const URL_BASE = "http://localhost/functions/v1/track-link";
const LINK = {
  id: "00000000-0000-0000-0000-000000000001",
  link_id: "lk-e205",
  tracking_id: "tr-e205",
  original_url: "https://example.com/destino",
  click_count: 2,
};

type Pending = { url: string; method: string };

// Servidor PostgREST/RPC falso: registra as chamadas e responde conforme o cenario.
function fakeBackend(pending: Pending[], opts: { rpcFails?: boolean } = {}) {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = input instanceof Request ? input.url : String(input);
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    pending.push({ url, method });
    const json = (body: unknown) =>
      new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });

    if (url.includes("/rpc/increment_link_click_count")) {
      return opts.rpcFails
        ? new Response(JSON.stringify({ message: "rpc off" }), { status: 500 })
        : json(null);
    }
    if (method === "GET" && url.includes("/rest/v1/tracked_links")) {
      // lookups: eq.link_id=lk-e205 acha; eq.id so vale para o UUID real do link.
      if (url.includes(`&link_id=eq.${LINK.link_id}`) && !url.includes(``link_id=eq.`${LINK.id}` ``)) return json(LINK);
      if (url.includes(`id=eq.${LINK.id}`)) return json(LINK);
      return json([]);
    }
    if (method === "GET" && url.includes("/rest/v1/tracking_events")) {
      return json([]);

    }
    if (method === "POST" || method === "PATCH") return json(null);
    return json(null);
  };
}

async function withEnv<T>(fn: () => Promise<T>, opts: { rpcFails?: boolean } = {}): Promise<{ result: T; pending: Pending[] }> {
  const pending: Pending[] = [];
  const originalFetch = globalThis.fetch;
  const originalUrl = Deno.env.get("SUPABASE_URL");
  const originalKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  Deno.env.set("SUPABASE_URL", "http://supabase.fake");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-fake");
  globalThis.fetch = fakeBackend(pending, opts) as typeof fetch;
  try {
    const result = await fn();
    return { result, pending };
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) Deno.env.delete("SUPABASE_URL"); else Deno.env.set("SUPABASE_URL", originalUrl);
    if (originalKey === undefined) Deno.env.delete("SUPABASE_SERVICE_ROLE_KEY"); else Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", originalKey);
  }
}

function linkUrl(qs: string): Request {
  return new Request(`${URL_BASE}?${qs}`, {
    method: "GET",
    headers: { "x-forwarded-for": "203.0.113.77", "user-agent": "deno-test" },
  });
}

Deno.test("track-link handler - validation", async () => {
  const req = new Request(URL_BASE, { method: "GET" });
  const res = await handler(req, CORS);
  assertEquals(res.status, 400);
});

Deno.test("track-link - link achado por link_id responde 302 e registra o clique em segundo plano (waitUntil)", async () => {
  const esperas: Promise<unknown>[] = [];
  const originalRuntime = (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime;
  (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime = { waitUntil: (p: Promise<unknown>) => esperas.push(p) };
  try {
    // O clique so precisa estar confirmado no registro depois que waitUntil roda:
    // aqui aguardamos todas as promessas enfileiradas no final.
    const res = await withEnv(async () => {
      const r2 = await handler(linkUrl("l=lk-e205&t=tr-e205"), CORS);
      assertEquals(r2.status, 302);
      assertEquals(r2.headers.get("location"), "https://example.com/destino");
      assertEquals(esperas.length, 1, "clique deve ser enfileirado em waitUntil");
      await Promise.all(esperas);
      return r2;
    });
    assertEquals(res.result.status, 302);
    const urls = res.pending.map((p) => `${p.method} ${p.url}`);
    assert(urls.some((u) => u.startsWith("GET") && u.includes("/rest/v1/tracked_links") && u.includes("link_id=eq.lk-e205")), "um select do link");
    assert(urls.some((u) => u.startsWith("GET") && u.includes("/rest/v1/tracking_events") && u.includes("event_type=eq.click")), "dedupe do clique");
    assert(urls.some((u) => u.startsWith("POST") && u.includes("/rpc/increment_link_click_count")), "incremento do clique");
    assert(urls.some((u) => u.startsWith("POST") && u.includes("/rest/v1/tracking_events")), "evento de clique gravado");
    // nao faz o segundo select por id quando ja achou por link_id
    assertEquals(urls.filter((u) => u.startsWith("GET") && u.includes("/rest/v1/tracked_links")).length, 1);
  } finally {
    (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime = originalRuntime;
  }
});

Deno.test("track-link - prefetch apenas redireciona sem registrar clique", async () => {
  const res = await withEnv(async () => {
    const req = new Request(`${URL_BASE}?l=lk-e205&t=tr-e205`, {
      method: "GET",
      headers: { purpose: "prefetch", "x-forwarded-for": "203.0.113.77" },
    });
    return await handler(req, CORS);
  });
  assertEquals(res.result.status, 302);
  const urls = res.pending.map((p) => `${p.method} ${p.url}`);
  assertEquals(urls.filter((u) => u.includes("tracking_events") || u.includes("increment_link")).length, 0);
});

Deno.test("track-link - link inexistente responde 404 sem segundo select quando o id nao e UUID", async () => {
  const res = await withEnv(async () => await handler(linkUrl("l=nao-existe-1&t=tr-e205"), CORS));
  assertEquals(res.result.status, 404);
  assertEquals(res.pending.filter((p) => p.url.includes("/rest/v1/tracked_links")).length, 1);
});

Deno.test("track-link - link por UUID faz o fallback pelo id", async () => {
  const res = await withEnv(async () => await handler(linkUrl(`l=${LINK.id}&t=tr-e205`), CORS));
  assertEquals(res.result.status, 302);
  const lookups = res.pending.filter((p) => p.url.includes("/rest/v1/tracked_links"));
  // 1o por link_id (nao acha), 2o por id (acha o proprio LINK)
  assertEquals(lookups.length, 2);
  assert(lookups[1].url.includes(`id=eq.${LINK.id}`));
});

Deno.test("track-link - destino invalido responde 400 e nao registra clique", async () => {
  const originalFetch = globalThis.fetch;
  const originalUrl = Deno.env.get("SUPABASE_URL");
  const originalKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  Deno.env.set("SUPABASE_URL", "http://supabase.fake");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-fake");
  const pending: Pending[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    pending.push({ url, method });
    if (url.includes("/rest/v1/tracked_links")) {
      return new Response(JSON.stringify({ ...LINK, original_url: "javascript:alert(1)" }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response("null", { status: 200, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
  try {
    const res = await handler(linkUrl("l=lk-e205&t=tr-e205"), CORS);
    assertEquals(res.status, 400);
    assertEquals(pending.filter((p) => p.url.includes("tracking_events") || p.url.includes("increment_link")).length, 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) Deno.env.delete("SUPABASE_URL"); else Deno.env.set("SUPABASE_URL", originalUrl);
    if (originalKey === undefined) Deno.env.delete("SUPABASE_SERVICE_ROLE_KEY"); else Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", originalKey);
  }
});

Deno.test("track-link - fallback do update quando o RPC do clique falha (sem EdgeRuntime aguarda o registro)", async () => {
  const originalRuntime = (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime;
  delete (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime;
  try {
    const res = await withEnv(async () => await handler(linkUrl("l=lk-e205&t=tr-e205"), CORS), { rpcFails: true });
    assertEquals(res.result.status, 302);
    const urls = res.pending.map((p) => `${p.method} ${p.url}`);
    assert(urls.some((u) => u.includes("increment_link_click_count")), "tentou o RPC");
    assert(urls.some((u) => u.startsWith("PATCH") && u.includes("/rest/v1/tracked_links")), "caiu no update do click_count");
    assert(urls.some((u) => u.startsWith("POST") && u.includes("/rest/v1/tracking_events")), "gravou o evento mesmo com o RPC falhando");
  } finally {
    (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime = originalRuntime;
  }
});