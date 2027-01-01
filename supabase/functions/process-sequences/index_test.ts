import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import { handler } from "./index.ts";
import { MOTIVO_SEM_ENVIO } from "../_shared/email-envio.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const CRON_TOKEN = "tok-cron-sequencias";

interface Captured {
  config: string | null;
  enrollments: Record<string, unknown>[];
  sequence: Record<string, unknown> | null;
  step: Record<string, unknown> | null;
  nextStep: Record<string, unknown> | null;
  prevExecution: Record<string, unknown> | null;
  executions: Record<string, unknown>[];
  tracked: Record<string, unknown>[];
  updates: { table: string; payload: Record<string, unknown> }[];
  rpcs: { name: string; args: unknown }[];
  selects: string[];
}

function capturedBase(): Captured {
  return {
    config: CRON_TOKEN,
    enrollments: [],
    sequence: null,
    step: null,
    nextStep: null,
    prevExecution: null,
    executions: [],
    tracked: [],
    updates: [],
    rpcs: [],
    selects: [],
  };
}

function createAdmin(c: Captured): SupabaseClient<any> {
  const from = (table: string) => {
    let op: "select" | "update" | "insert" | null = null;
    let selectStr = "";
    const builder: Record<string, unknown> = {
      select(cols = "*") {
        op = "select";
        selectStr = cols;
        c.selects.push(`${table}:${cols}`);
        return builder;
      },
      update(p: Record<string, unknown>) {
        op = "update";
        if (table === "sequence_enrollments" && p) {
          c.updates.push({ table, payload: p });
        }
        return builder;
      },
      insert(rows: Record<string, unknown> | Record<string, unknown>[]) {
        op = "insert";
        const list = Array.isArray(rows) ? rows : [rows];
        if (table === "sequence_step_executions") c.executions.push(...list);
        if (table === "tracked_emails") c.tracked.push(...list);
        return Promise.resolve({ error: null });
      },
      eq() {
        return builder;
      },
      lte() {
        return builder;
      },
      order() {
        return builder;
      },
      limit() {
        return builder;
      },
      single() {
        if (table === "email_sequences") {
          return Promise.resolve({
            data: c.sequence,
            error: c.sequence ? null : { message: "not found" },
          });
        }
        if (table === "sequence_steps") {
          const val = selectStr === "delay_days, delay_hours"
            ? c.nextStep
            : c.step;
          return Promise.resolve({
            data: val,
            error: val ? null : { message: "not found" },
          });
        }
        if (table === "sequence_step_executions") {
          return Promise.resolve({ data: c.prevExecution, error: null });
        }
        return Promise.resolve({ data: null, error: null });
      },
      maybeSingle() {
        if (table === "internal_config") {
          return Promise.resolve({
            data: c.config === null ? null : { value: c.config },
            error: null,
          });
        }
        return Promise.resolve({ data: null, error: null });
      },
      then(resolve: (v: unknown) => void) {
        if (table === "internal_config") {
          return Promise.resolve({
            data: c.config === null ? null : { value: c.config },
            error: null,
          }).then(resolve);
        }
        if (table === "sequence_enrollments" && op === "select") {
          return Promise.resolve({ data: c.enrollments, error: null }).then(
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
    rpc(name: string, args: unknown) {
      c.rpcs.push({ name, args });
      return Promise.resolve({ data: null, error: null });
    },
  } as unknown as SupabaseClient<any>;
}

function sequence(over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "seq-1",
    user_id: "user-1",
    name: "Onboarding",
    status: "active",
    settings: {
      send_hours_start: 0,
      send_hours_end: 24,
      send_on_weekends: true,
      timezone: "UTC",
    },
    ...over,
  };
}

function step(over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "step-1",
    sequence_id: "seq-1",
    step_order: 1,
    subject: "Olá {{first_name}}, tudo bem {{name}}?",
    body: "Corpo",
    delay_days: 1,
    delay_hours: 2,
    trigger_condition: "always",
    is_active: true,
    ...over,
  };
}

function enrollment(
  over: Record<string, unknown> = {},
): Record<string, unknown> {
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

function req(token = CRON_TOKEN, method = "POST"): Request {
  return new Request("http://localhost/process-sequences", {
    method,
    headers: token ? { "x-cron-secret": token } : {},
  });
}

Deno.test("token invalido retorna 401 sem consultar banco", async () => {
  const c2 = capturedBase();
  const res = await handler(req("errado"), createAdmin(c2));
  assertEquals(res.status, 401);
  const body = await res.json();
  assertEquals(body.error, "Unauthorized");
  assertEquals(
    c2.selects.filter((s) => !s.startsWith("internal_config")).length,
    0,
  );
});

Deno.test("sem inscricoes vencidas retorna 200 vazio", async () => {
  const c = capturedBase();
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.success, true);
  assertEquals(body.processed, 0);
  assertEquals(body.message, "No enrollments due for processing");
  assertEquals(c.executions.length, 0);
  assertEquals(c.tracked.length, 0);
});

Deno.test("passo ativo e registrado como nao enviado sem provedor", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment()];
  c.sequence = sequence();
  c.step = step();
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.success, true);
  assertEquals(body.processed, 1);
  assertEquals(body.sent, 0);
  assertEquals(body.errors, 0);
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
  assert(
    /^[0-9a-f-]{36}$/.test(String(exec.tracking_id)),
    `tracking_id invalido: ${exec.tracking_id}`,
  );
  assertEquals(c.tracked.length, 1);
  assertEquals(c.tracked[0].delivery_status, "pending");
  assertEquals(c.tracked[0].subject, "Olá Maria, tudo bem Maria Silva?");
  assertEquals(c.tracked[0].recipient_email, "maria@exemplo.com");
  assertEquals(c.tracked[0].metadata, {
    sequence_id: "seq-1",
    step_id: "step-1",
    enrollment_id: "enr-1",
    step_order: 1,
  });
  assertEquals(c.updates.length, 1);
  assertEquals(c.updates[0].payload.current_step, 1);
  assertEquals(c.updates[0].payload.next_step_at, null);
});

Deno.test("sem proximo passo agenda null", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment()];
  c.sequence = sequence();
  c.step = step();
  c.nextStep = null;
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  assertEquals(c.updates.length, 1);
  assertEquals(c.updates[0].payload.current_step, 1);
  assertEquals(c.updates[0].payload.next_step_at, null);
});

Deno.test("com proximo passo calcula proxima data pelo delay", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment()];
  c.sequence = sequence();
  c.step = step();
  c.nextStep = { delay_days: 1, delay_hours: 2 };
  const antes = Date.now();
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  const agendado = c.updates[0].payload.next_step_at;
  assertEquals(typeof agendado, "string");
  const deltaMs = Date.parse(String(agendado)) - antes;
  const esperado = (1 * 24 + 2) * 3600 * 1000;
  assert(
    deltaMs > esperado - 60000 && deltaMs < esperado + 60000,
    `delta inesperado: ${deltaMs} vs ${esperado}`,
  );
});

Deno.test("sem proximo passo da sequencia marca inscricao como concluida", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment({ current_step: 3 })];
  c.sequence = sequence();
  c.step = null;
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.processed, 0);
  assertEquals(c.executions.length, 0);
  assertEquals(c.updates.length, 1);
  assertEquals(c.updates[0].payload.status, "completed");
  assertEquals(typeof c.updates[0].payload.completed_at, "string");
  assert(
    c.rpcs.some(
      (r) =>
        r.name === "increment_sequence_completed" &&
        JSON.stringify(r.args) === JSON.stringify({ seq_id: "seq-1" }),
    ),
  );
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
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.processed, 0);
  assertEquals(c.executions.length, 0);
  assertEquals(c.tracked.length, 0);
});

Deno.test("sequencia inativa e ignorada", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment()];
  c.sequence = sequence({ status: "paused" });
  c.step = step();
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.processed, 0);
  assertEquals(c.executions.length, 0);
});

Deno.test("gatilho if_not_opened pula passo quando anterior foi aberto", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment({ current_step: 1 })];
  c.sequence = sequence();
  c.step = step({ step_order: 2, trigger_condition: "if_not_opened" });
  c.prevExecution = { opened_at: "2026-01-01T00:00:00.000Z", clicked_at: null };
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.processed, 0);
  assertEquals(c.executions.length, 0);
  assertEquals(c.tracked.length, 0);
  assertEquals(c.updates.length, 1);
  assertEquals(c.updates[0].payload.current_step, 2);
});

Deno.test("gatilho always nao pula passo mesmo com anterior aberto", async () => {
  const c = capturedBase();
  c.enrollments = [enrollment({ current_step: 1 })];
  c.sequence = sequence();
  c.step = step({ step_order: 2, trigger_condition: "always" });
  c.prevExecution = { opened_at: "2026-01-01T00:00:00.000Z", clicked_at: null };
  const res = await handler(req(), createAdmin(c));
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.processed, 1);
  assertEquals(c.executions.length, 1);
  assertEquals(c.executions[0].status, "failed");
  assertEquals(c.executions[0].error_message, MOTIVO_SEM_ENVIO.SEM_PROVEDOR);
});
