import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { handler } from "./index.ts";
import { MOTIVO_SEM_ENVIO } from "../_shared/email-envio.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const SEGREDO = "segredo-webhook-teste";

interface Captured {
  enrollments: Record<string, unknown>[];
  activeUserIds: string[];
  sequence: Record<string, unknown> | null;
  step: Record<string, unknown> | null;
  nextStep: Record<string, unknown> | null;
  prevExecution: Record<string, unknown> | null;
  executions: Record<string, unknown>[];
  tracked: Record<string, unknown>[];
  logs: Record<string, unknown>[];
  updates: { table: string; payload: Record<string, unknown> }[];
  rpcs: { name: string; args?: Record<string, unknown> }[];
  selects: string[];
  enrollmentError: Error | null;
}

function capturedBase(): Captured {
  return {
    enrollments: [],
    activeUserIds: [],
    sequence: null,
    step: null,
    nextStep: null,
    prevExecution: null,
    executions: [],
    tracked: [],
    logs: [],
    updates: [],
    rpcs: [],
    selects: [],
    enrollmentError: null,
  };
}

function createAdmin(c: Captured): SupabaseClient<any> {
  const from = (table: string) => {
    let op: "select" | "update" | "insert" | null = null;
    let selectStr = "*";
    const b = {
      select(cols = "*") {
        op = "select";
        selectStr = cols;
        c.selects.push(`${table}:${selectStr}`);
        return b;
      },
      update(p: Record<string, unknown>) {
        op = "update";
        if (table === "sequence_enrollments") {
          c.updates.push({ table, payload: p });
        }
        return b;
      },
      insert(rows: unknown) {
        const arr = Array.isArray(rows) ? rows : [rows];
        const lists: Record<string, Record<string, unknown>[]> = {
          sequence_step_executions: c.executions,
          tracked_emails: c.tracked,
          webhook_logs: c.logs,
        };
        const list = lists[table] ?? null;
        if (list) list.push(...(arr as Record<string, unknown>[]));
        return Promise.resolve({ error: null });
      },
      eq() {
        return b;
      },
      lte() {
        return b;
      },
      order() {
        return b;
      },
      limit() {
        return b;
      },
      single() {
        if (table === "email_sequences") {
          return Promise.resolve(
            c.sequence
              ? { data: c.sequence, error: null }
              : { data: null, error: { message: "not found" } },
          );
        }
        if (table === "sequence_steps") {
          const v = selectStr === "delay_days, delay_hours"
            ? c.nextStep
            : c.step;
          return Promise.resolve(
            v
              ? { data: v, error: null }
              : { data: null, error: { message: "not found" } },
          );
        }
        if (table === "sequence_step_executions") {
          return Promise.resolve(
            c.prevExecution
              ? { data: c.prevExecution, error: null }
              : { data: null, error: { message: "not found" } },
          );
        }
        return Promise.resolve({ data: null, error: null });
      },
      maybeSingle() {
        return Promise.resolve({ data: null, error: null });
      },
      then(resolve: (v: unknown) => void) {
        let result: unknown = { data: null, error: null };
        if (table === "sequence_enrollments" && op === "select") {
          result = c.enrollmentError
            ? { data: null, error: c.enrollmentError }
            : { data: c.enrollments, error: null };
        }
        if (table === "email_sequences" && op === "select") {
          result = {
            data: c.activeUserIds.map((id) => ({ user_id: id })),
            error: null,
          };
        }
        return Promise.resolve(result).then(resolve);
      },
    };
    return b;
  };
  const rpc = (name: string, args?: Record<string, unknown>) => {
    c.rpcs.push({ name, args });
    return Promise.resolve({ data: null, error: null });
  };
  return { from, rpc } as unknown as SupabaseClient<any>;
}

function sequence(over: Record<string, unknown> = {}) {
  return {
    id: "seq-1",
    user_id: "user-1",
    name: "Onboarding",
    status: "active",
    settings: {
      send_hours_start: 0,
      send_hours_end: 24,
      send_on_weekends: true,
    },
    ...over,
  };
}
function step(over: Record<string, unknown> = {}) {
  return {
    id: "step-1",
    sequence_id: "seq-1",
    step_order: 1,
    subject: "Ola {{first_name}} de {{name}} {{email}}",
    body: "Corpo",
    delay_days: 1,
    delay_hours: 2,
    trigger_condition: "always",
    is_active: true,
    ...over,
  };
}
function enrollment(over: Record<string, unknown> = {}) {
  return {
    id: "enr-1",
    sequence_id: "seq-1",
    user_id: "user-1",
    contact_email: "maria@exemplo.com",
    contact_name: "Maria Silva",
    current_step: 0,
    status: "active",
    next_step_at: "2026-01-01T00:00:00.000Z",
    ...over,
  };
}
function req(
  headers: Record<string, string> = { "x-webhook-secret": SEGREDO },
  method = "POST",
) {
  return new Request("http://localhost/webhook-sequences", { method, headers });
}

async function withSecret<T>(
  valor: string | null,
  fn: () => Promise<T>,
): Promise<T> {
  const antes = Deno.env.get("SEQUENCE_WEBHOOK_SECRET");
  if (valor === null) Deno.env.delete("SEQUENCE_WEBHOOK_SECRET");
  else Deno.env.set("SEQUENCE_WEBHOOK_SECRET", valor);
  try {
    return await fn();
  } finally {
    if (antes === undefined) Deno.env.delete("SEQUENCE_WEBHOOK_SECRET");
    else Deno.env.set("SEQUENCE_WEBHOOK_SECRET", antes);
  }
}

Deno.test("metodo nao permitido retorna 405", async () => {
  const c = capturedBase();
  const res = await withSecret(
    SEGREDO,
    () => handler(req(undefined, "PUT"), createAdmin(c)),
  );
  assertEquals(res.status, 405);
  assertEquals((await res.json()).error, "Method not allowed");
  assertEquals(c.selects.length, 0);
});

Deno.test("sem segredo configurado retorna 500", async () => {
  const c = capturedBase();
  const res = await withSecret(null, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 500);
  assertEquals((await res.json()).error, "Webhook not configured");
  assertEquals(c.selects.length, 0);
});

Deno.test("segredo errado retorna 401", async () => {
  const c = capturedBase();
  const res = await withSecret(
    SEGREDO,
    () => handler(req({ "x-webhook-secret": "errado" }), createAdmin(c)),
  );
  assertEquals(res.status, 401);
  assertEquals((await res.json()).error, "Unauthorized");
  assertEquals(c.selects.length, 0);
});

Deno.test("segredo por query string e aceito", async () => {
  const c = capturedBase();
  const r = new Request(
    `http://localhost/webhook-sequences?secret=${SEGREDO}`,
    { method: "GET" },
  );
  const res = await withSecret(SEGREDO, () => handler(r, createAdmin(c)));
  assertEquals(res.status, 200);
});

Deno.test("sem inscricoes vencidas registra log por usuario com sequencia ativa", async () => {
  const c = capturedBase();
  c.activeUserIds = ["user-1", "user-1", "user-2"];
  const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.success, true);
  assertEquals(body.processed, 0);
  assertEquals(body.message, "No enrollments due for processing");
  assertEquals(typeof body.timestamp, "string");
  assertEquals(c.logs.length, 2);
  const log = c.logs[0];
  assertEquals(log.event_type, "sequence_processing");
  assertEquals(log.success, true);
  assertEquals(log.response_status, 200);
  assertEquals(log.payload, {
    processed: 0,
    errors: 0,
    enrollments_due: 0,
    message: "Nenhum passo de sequencia pendente (nenhum envio realizado)",
  });
  assertEquals(c.logs[1].user_id, "user-2");
  assertEquals(c.executions.length, 0);
});

Deno.test("erro ao buscar inscricoes retorna 500", async () => {
  const c = capturedBase();
  c.enrollmentError = new Error("falha db");
  const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 500);
  const body = await res.json();
  assertEquals(body.success, false);
  assertEquals(body.error, "falha db");
});

Deno.test("passo ativo registrado como nao enviado sem provedor", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment()];
  c.sequence = sequence();
  c.step = step();
  c.nextStep = null;
  const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.success, true);
  assertEquals(body.processed, 1);
  assertEquals(body.errors, 0);
  assertEquals(body.sent, 0);
  assertEquals(
    body.message,
    "Processed 1 enrollments without sending (provider not called) with 0 errors",
  );
  assertEquals(c.executions.length, 1);
  const exec = c.executions[0];
  assertEquals(exec.enrollment_id, "enr-1");
  assertEquals(exec.step_id, "step-1");
  assertEquals(exec.status, "failed");
  assertEquals(exec.sent_at, null);
  assertEquals(exec.provider_message_id, null);
  assertEquals(exec.error_message, MOTIVO_SEM_ENVIO.SEM_PROVEDOR);
  assertEquals(typeof exec.tracking_id, "string");
  assertEquals(c.tracked.length, 1);
  assertEquals(c.tracked[0].delivery_status, "pending");
  assertEquals(c.tracked[0].tracking_id, exec.tracking_id);
  assertEquals(
    c.tracked[0].subject,
    "Ola Maria de Maria Silva maria@exemplo.com",
  );
  assertEquals(c.tracked[0].recipient_email, "maria@exemplo.com");
  assertEquals(c.tracked[0].metadata, {
    sequence_id: "seq-1",
    step_id: "step-1",
    enrollment_id: "enr-1",
    step_order: 1,
  });
  assertEquals(c.updates.length, 1);
  assertEquals(c.updates[0].payload, { current_step: 1, next_step_at: null });
  assertEquals(c.logs.length, 1);
  assertEquals(c.logs[0].payload, {
    processed: 1,
    errors: 0,
    enrollments_due: 1,
    message: "Processados 1 passos sem envio",
  });
  assertEquals(c.logs[0].user_id, "user-1");
  assertEquals(c.logs[0].success, true);
});

Deno.test("com proximo passo agenda delay_days + delay_hours", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment()];
  c.sequence = sequence();
  c.step = step();
  c.nextStep = { delay_days: 1, delay_hours: 2 };
  const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 200);
  const upd = c.updates[0].payload as {
    current_step: number;
    next_step_at: string;
  };
  assertEquals(upd.current_step, 1);
  const delta = new Date(upd.next_step_at).getTime() - Date.now();
  assertEquals(Math.abs(delta - 26 * 3600 * 1000) < 60_000, true);
});

Deno.test("sem proximo passo marca inscricao como concluida", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment()];
  c.sequence = sequence();
  c.step = null;
  const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.processed, 0);
  assertEquals(c.executions.length, 0);
  assertEquals(c.tracked.length, 0);
  const upd = c.updates[0].payload;
  assertEquals(upd.status, "completed");
  assertEquals(typeof upd.completed_at, "string");
  assertEquals(c.rpcs[0], {
    name: "increment_sequence_completed",
    args: { seq_id: "seq-1" },
  });
  assertEquals(c.logs.length, 1);
  assertEquals((c.logs[0].payload as Record<string, unknown>).processed, 0);
});

Deno.test("fora da janela de envio nao registra passo", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment()];
  c.sequence = sequence({
    settings: {
      send_hours_start: 0,
      send_hours_end: 0,
      send_on_weekends: true,
    },
  });
  c.step = step();
  const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.processed, 0);
  assertEquals(c.executions.length, 0);
  assertEquals(c.tracked.length, 0);
  assertEquals(c.updates.length, 0);
  assertEquals(c.logs.length, 1);
});

Deno.test("sequencia inexistente ou inativa e ignorada", async () => {
  for (const seq of [null, sequence({ status: "paused" })]) {
    const c = capturedBase();
    c.enrollments = [enrollment()];
    c.sequence = seq;
    c.step = step();
    const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
    assertEquals(res.status, 200);
    assertEquals((await res.json()).processed, 0);
    assertEquals(c.executions.length, 0);
    assertEquals(c.updates.length, 0);
  }
});

Deno.test("trigger if_not_opened pula passo quando anterior foi aberto", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment({ current_step: 1 })];
  c.sequence = sequence();
  c.step = step({
    id: "step-2",
    step_order: 2,
    trigger_condition: "if_not_opened",
  });
  c.prevExecution = {
    id: "exec-prev",
    opened_at: "2026-01-01T00:00:00.000Z",
    clicked_at: null,
  };
  c.nextStep = null;
  const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.processed, 0);
  assertEquals(c.executions.length, 0);
  assertEquals(c.updates.length, 1);
  assertEquals(c.updates[0].payload, { current_step: 2, next_step_at: null });
});

Deno.test("trigger always nao pula mesmo com anterior aberto", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment({ current_step: 1 })];
  c.sequence = sequence();
  c.step = step({ id: "step-2", step_order: 2, trigger_condition: "always" });
  c.prevExecution = {
    id: "exec-prev",
    opened_at: "2026-01-01T00:00:00.000Z",
    clicked_at: null,
  };
  const res = await withSecret(SEGREDO, () => handler(req(), createAdmin(c)));
  assertEquals(res.status, 200);
  assertEquals((await res.json()).processed, 1);
  assertEquals(c.executions.length, 1);
  assertEquals(c.executions[0].status, "failed");
  assertEquals(c.executions[0].error_message, MOTIVO_SEM_ENVIO.SEM_PROVEDOR);
});
