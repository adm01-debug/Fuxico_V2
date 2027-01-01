import {
  assertEquals,
  assert,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  decidirEnvio,
  decidirPorStatus,
  enviarPeloProvedor,
  linhaExecucaoPasso,
  MOTIVO_SEM_ENVIO,
} from "./email-envio.ts";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// ---- decisão a partir da resposta do provedor ----

Deno.test("sucesso com id grava enviado com id e data", async () => {
  const r = jsonResponse({ id: "re_abc123" }, 200);
  const d = decidirEnvio(r, await r.json());
  assertEquals(d.enviado, true);
  assertEquals(d.provedorMessageId, "re_abc123");
  assertEquals(d.statusHttp, 200);
  assertEquals(d.motivo, undefined);

  const linha = linhaExecucaoPasso(
    { enrollment_id: "e1", step_id: "s1", tracking_id: "t1" },
    d,
  );
  assertEquals(linha.status, "sent");
  assertEquals(linha.provider_message_id, "re_abc123");
  assert(linha.sent_at !== null && !Number.isNaN(Date.parse(linha.sent_at)));
  assertEquals(linha.error_message, undefined);
});

Deno.test("sucesso com id cercado de espaços usa id limpo", async () => {
  const r = jsonResponse({ id: "  re_xyz  " }, 201);
  const d = decidirEnvio(r, await r.json());
  assertEquals(d.enviado, true);
  assertEquals(d.provedorMessageId, "re_xyz");
});

Deno.test("id ausente no 2xx nunca vira enviado", () => {
  const d = decidirEnvio(jsonResponse({ ok: true }, 200));
  assertEquals(d.enviado, false);
  assertEquals(d.provedorMessageId, null);
  assertEquals(d.motivo, MOTIVO_SEM_ENVIO.ID_VAZIO);

  const linha = linhaExecucaoPasso(
    { enrollment_id: "e1", step_id: "s1", tracking_id: "t1" },
    d,
  );
  assertEquals(linha.status, "failed");
  assertEquals(linha.sent_at, null);
  assertEquals(linha.provider_message_id, null);
  assertEquals(linha.error_message, MOTIVO_SEM_ENVIO.ID_VAZIO);
});

Deno.test("id vazio ou só espaços nunca vira enviado", () => {
  for (const id of ["", "   ", null, 123]) {
    const d = decidirEnvio(jsonResponse({ id }, 200));
    assertEquals(d.enviado, false);
    assertEquals(d.provedorMessageId, null);
    assertEquals(d.motivo, MOTIVO_SEM_ENVIO.ID_VAZIO);
  }
});

Deno.test("recusa do provedor nunca vira enviado", () => {
  const d = decidirEnvio(jsonResponse({ message: "invalid" }, 422));
  assertEquals(d.enviado, false);
  assertEquals(d.provedorMessageId, null);
  assertEquals(d.motivo, MOTIVO_SEM_ENVIO.RECUSA);
  assertEquals(d.statusHttp, 422);
});

Deno.test("erro 5xx do provedor nunca vira enviado", () => {
  const d = decidirEnvio(jsonResponse({ error: "boom" }, 503));
  assertEquals(d.enviado, false);
  assertEquals(d.motivo, MOTIVO_SEM_ENVIO.RECUSA);
  assertEquals(d.statusHttp, 503);
});

Deno.test("sem permissão (401/403) nunca vira enviado", () => {
  for (const status of [401, 403]) {
    const d = decidirEnvio(jsonResponse({}, status));
    assertEquals(d.enviado, false);
    assertEquals(d.motivo, MOTIVO_SEM_ENVIO.SEM_PERMISSAO);
    assertEquals(d.statusHttp, status);
  }
});

Deno.test("resposta ausente nunca vira enviado", () => {
  for (const r of [null, undefined]) {
    const d = decidirEnvio(r);
    assertEquals(d.enviado, false);
    assertEquals(d.motivo, MOTIVO_SEM_ENVIO.ERRO_PROVEDOR);
  }
});

Deno.test("decidirPorStatus atalho segue a mesma regra", () => {
  assertEquals(decidirPorStatus(200, "id_1").enviado, true);
  assertEquals(decidirPorStatus(200, "").enviado, false);
  assertEquals(decidirPorStatus(500, "id_1").enviado, false);
});

// ---- chamada ao provedor (fetch simulado) ----

Deno.test("enviarPeloProvedor: sucesso envia POST com Bearer e devolve id", async () => {
  const captured: { url?: string; init?: RequestInit } = {};
  const fakeFetch = ((url: string | URL | Request, init?: RequestInit) => {
    captured.url = String(url);
    captured.init = init ?? {};
    return Promise.resolve(jsonResponse({ id: "re_1" }, 200));
  }) as typeof fetch;

  const r = await enviarPeloProvedor(
    "https://api.exemplo.test/emails",
    "chave-teste",
    { to: "a@b.com", subject: "Oi" },
    1000,
    fakeFetch,
  );
  assertEquals(r.decisao.enviado, true);
  assertEquals(r.decisao.provedorMessageId, "re_1");
  assertEquals(captured.url, "https://api.exemplo.test/emails");
  assertEquals(captured.init!.method, "POST");
  const headers = captured.init!.headers as Record<string, string>;
  assertEquals(headers.Authorization, "Bearer chave-teste");
  assertEquals(headers["Content-Type"], "application/json");
  assertEquals(JSON.parse(String(captured.init!.body)).to, "a@b.com");
});

Deno.test("enviarPeloProvedor: sem chave não chama o provedor", async () => {
  let called = false;
  const fakeFetch = (() => {
    called = true;
    return Promise.resolve(jsonResponse({ id: "x" }, 200));
  }) as typeof fetch;
  const r = await enviarPeloProvedor("https://api.exemplo.test/emails", "", {}, 1000, fakeFetch);
  assertEquals(called, false);
  assertEquals(r.decisao.enviado, false);
  assertEquals(r.decisao.motivo, MOTIVO_SEM_ENVIO.SEM_CHAVE);
  assertEquals(r.resposta, null);
});

Deno.test("enviarPeloProvedor: tempo esgotado nunca vira enviado", async () => {
  const fakeFetch = (() =>
    Promise.reject(new DOMException("abortado", "AbortError"))) as typeof fetch;
  const r = await enviarPeloProvedor("https://api.exemplo.test/emails", "k", {}, 50, fakeFetch);
  assertEquals(r.decisao.enviado, false);
  assertEquals(r.decisao.motivo, MOTIVO_SEM_ENVIO.TIMEOUT);
  assertEquals(r.resposta, null);

  const fakeFetch2 = (() =>
    Promise.reject(new DOMException("timeout", "TimeoutError"))) as typeof fetch;
  const r2 = await enviarPeloProvedor("https://api.exemplo.test/emails", "k", {}, 50, fakeFetch2);
  assertEquals(r2.decisao.motivo, MOTIVO_SEM_ENVIO.TIMEOUT);
});

Deno.test("enviarPeloProvedor: erro de rede nunca vira enviado", async () => {
  const fakeFetch = (() => Promise.reject(new TypeError("network"))) as typeof fetch;
  const r = await enviarPeloProvedor("https://api.exemplo.test/emails", "k", {}, 50, fakeFetch);
  assertEquals(r.decisao.enviado, false);
  assertEquals(r.decisao.motivo, MOTIVO_SEM_ENVIO.ERRO_PROVEDOR);
});

Deno.test("enviarPeloProvedor: corpo não-JSON em 2xx nunca vira enviado", async () => {
  const fakeFetch = (() =>
    Promise.resolve(new Response("ok", { status: 200 }))) as typeof fetch;
  const r = await enviarPeloProvedor("https://api.exemplo.test/emails", "k", {}, 50, fakeFetch);
  assertEquals(r.decisao.enviado, false);
  assertEquals(r.decisao.motivo, MOTIVO_SEM_ENVIO.ID_VAZIO);
});