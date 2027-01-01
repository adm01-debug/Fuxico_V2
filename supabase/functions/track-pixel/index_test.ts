import { assertEquals, assert } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { handler } from "./index.ts";

const PIXEL_URL = "http://localhost/functions/v1/track-pixel";
type Pending = { url: string; method: string; body?: string };

// Servidor PostgREST falso: registra chamadas e responde vazio (sem dedupe).
function fakeBackend(pending: Pending[]) {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = input instanceof Request ? input.url : String(input);
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const body = typeof init?.body === "string" ? init.body : undefined;
    pending.push({ url, method, body });
    if (method === "GET") return new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } });
    return new Response("null", { status: 200, headers: { "Content-Type": "application/json" } });
  };
}

async function withEnv<T>(fn: () => Promise<T>): Promise<{ result: T; pending: Pending[] }> {
  const pending: Pending[] = [];
  const originalFetch = globalThis.fetch;
  const originalUrl = Deno.env.get("SUPABASE_URL");
  const originalKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  Deno.env.set("SUPABASE_URL", "https://supabase.fake");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-fake");
  globalThis.fetch = fakeBackend(pending) as typeof fetch;
  try {
    const result = await fn();
    return { result, pending };
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) Deno.env.delete("SUPABASE_URL"); else Deno.env.set("SUPABASE_URL", originalUrl);
    if (originalKey === undefined) Deno.env.delete("SUPABASE_SERVICE_ROLE_KEY"); else Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", originalKey);
  }
}

Deno.test("track-pixel - responde GIF 200 e enfileira a abertura em waitUntil", async () => {
  const esperas: Promise<unknown>[] = [];
  const originalRuntime = (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime;
  (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime = { waitUntil: (p: Promise<unknown>) => esperas.push(p) };
  try {
    const res = await withEnv(async () => {
      const r = await handler(new Request(`${PIXEL_URL}?t=tr-e205`, { headers: { "x-forwarded-for": "203.0.113.10", "user-agent": "deno-test" } }));
      assertEquals(r.status, 200);
      assertEquals(r.headers.get("content-type"), "image/gif");
      const bytes = new Uint8Array(await r.arrayBuffer());
      assert(bytes.length > 0);
      assertEquals(bytes[0], 0x47); // 'G'
      assertEquals(esperas.length, 1, "gravacao da abertura enfileirada em waitUntil");
      await Promise.all(esperas);
      return r;
    });
    const urls = res.pending.map((p) => `${p.method} ${p.url}`);
    assert(urls.some((u) => u.startsWith("GET") && u.includes("/rest/v1/tracking_events") && u.includes("event_type=eq.open")), "dedupe de abertura");
    assert(urls.some((u) => u.startsWith("GET") && u.includes("/rest/v1/tracked_emails")), "busca do remetente para self-open");
    assert(urls.some((u) => u.startsWith("POST") && u.includes("/rest/v1/tracking_events")), "grava o evento de abertura");
    const insert = res.pending.find((p) => p.method === "POST");
    assert(insert?.body?.includes('"event_type":"open"'));
    assert(insert?.body?.includes('"tracking_id":"tr-e205"'));
  } finally {
    (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime = originalRuntime;
  }
});

Deno.test("track-pixel - sem EdgeRuntime grava a abertura antes de responder", async () => {
  const originalRuntime = (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime;
  delete (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime;
  try {
    const res = await withEnv(async () => await handler(new Request(`${PIXEL_URL}?t=tr-e205`, { headers: { "x-forwarded-for": "203.0.113.11" } })));
    assertEquals(res.result.status, 200);
    assert(res.pending.some((p) => p.method === "POST" && p.url.includes("/rest/v1/tracking_events")), "gravacao aguardada");
  } finally {
    (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime = originalRuntime;
  }
});

Deno.test("track-pixel - sem t devolve GIF e nao registra nada", async () => {
  const res = await withEnv(async () => await handler(new Request(PIXEL_URL, { headers: { "x-forwarded-for": "203.0.113.12" } })));
  assertEquals(res.result.status, 200);
  assertEquals(res.result.headers.get("content-type"), "image/gif");
  assertEquals(res.pending.length, 0);
});

Deno.test("track-pixel - prefetch devolve GIF e nao registra nada", async () => {
  const res = await withEnv(async () => await handler(new Request(`${PIXEL_URL}?t=tr-e205`, { headers: { purpose: "prefetch", "x-forwarded-for": "203.0.113.13" } })));
  assertEquals(res.result.status, 200);
  assertEquals(res.result.headers.get("content-type"), "image/gif");
  assertEquals(res.pending.length, 0);
});

Deno.test("track-pixel - resposta carrega os cabecalhos de CORS do middleware", async () => {
  const res = await withEnv(async () => await handler(new Request(`${PIXEL_URL}?t=tr-e205`, { headers: { purpose: "prefetch", origin: "https://app.fuxico.test" } })));
  // o middleware fixa a origem permitida e o pixel nao a sobrescreve mais
  assertEquals(res.result.headers.get("Access-Control-Allow-Origin"), "https://fuxico-v2.vercel.app");
});
