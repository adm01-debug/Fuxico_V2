/* eslint-disable no-console -- structured logging / background job / test diagnostics */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  cronAuthError,
  cronAuthStatus,
  verifyCronRequest,
} from "../_shared/cron-auth.ts";

interface SequenceEnrollment {
  id: string;
  sequence_id: string;
  user_id: string;
  contact_email: string;
  contact_name: string | null;
  current_step: number;
  status: string;
  next_step_at: string;
}

interface SequenceStep {
  id: string;
  sequence_id: string;
  step_order: number;
  subject: string;
  body: string;
  delay_days: number;
  delay_hours: number;
  trigger_condition: string;
  is_active: boolean;
}

interface EmailSequence {
  id: string;
  user_id: string;
  name: string;
  status: string;
  settings: {
    send_on_weekends: boolean;
    send_hours_start: number;
    send_hours_end: number;
    timezone: string;
  };
}

// Type for step execution record
interface StepExecution {
  id: string;
  enrollment_id: string;
  step_id: string;
  tracking_id: string | null;
  status: string;
  sent_at: string | null;
  opened_at: string | null;
  clicked_at: string | null;
  replied_at: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

// Type for Supabase client
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  linhaExecucaoPasso,
  MOTIVO_SEM_ENVIO,
} from "../_shared/email-envio.ts";

type AdminClient = SupabaseClient<any>;

async function completarInscricao(
  supabase: AdminClient,
  enrollment: SequenceEnrollment,
) {
  // No more steps - mark as completed
  await supabase
    .from("sequence_enrollments")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("id", enrollment.id);

  // Update sequence stats
  await supabase.rpc("increment_sequence_completed", {
    seq_id: enrollment.sequence_id,
  });

  console.log(`Enrollment ${enrollment.id} completed - no more steps`);
}

async function pularPorGatilho(
  supabase: AdminClient,
  enrollment: SequenceEnrollment,
  stepData: SequenceStep,
): Promise<boolean> {
  const { data: prevExecution } = await supabase
    .from("sequence_step_executions")
    .select("*")
    .eq("enrollment_id", enrollment.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  return prevExecution
    ? evaluateTriggerCondition(stepData.trigger_condition, prevExecution)
    : false;
}

export async function handler(
  req: Request,
  supabaseOverride?: AdminClient,
): Promise<Response> {
  const corsHeaders = getCorsHeaders(req.headers.get("origin"));

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    const supabase = supabaseOverride ??
      createClient(supabaseUrl, supabaseServiceKey);

    // SECURITY: apenas o pg_cron, com o token de internal_config, pode disparar
    // o envio de sequencias. Antes o guard aceitava qualquer header Authorization
    // e, sem CRON_SECRET configurado, nem era avaliado.
    const cronAuth = await verifyCronRequest(req, supabase);
    if (cronAuth !== "ok") {
      return new Response(JSON.stringify({ error: cronAuthError(cronAuth) }), {
        status: cronAuthStatus(cronAuth),
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Processing email sequences...");

    // Get all enrollments that are due for next step
    const now = new Date().toISOString();
    const { data: dueEnrollments, error: enrollmentError } = await supabase
      .from("sequence_enrollments")
      .select("*")
      .eq("status", "active")
      .lte("next_step_at", now);

    if (enrollmentError) {
      console.error("Error fetching enrollments:", enrollmentError);
      throw enrollmentError;
    }

    console.log(
      `Found ${dueEnrollments?.length || 0} enrollments due for processing`,
    );

    if (!dueEnrollments || dueEnrollments.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          processed: 0,
          message: "No enrollments due for processing",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    let processedCount = 0;
    let errorCount = 0;

    for (const enrollment of dueEnrollments as SequenceEnrollment[]) {
      try {
        // Get the sequence
        const { data: sequence, error: seqError } = await supabase
          .from("email_sequences")
          .select("*")
          .eq("id", enrollment.sequence_id)
          .single();

        if (seqError || !sequence || sequence.status !== "active") {
          console.log(
            `Skipping enrollment ${enrollment.id}: sequence not active`,
          );
          continue;
        }

        const seq = sequence as EmailSequence;

        // Check if within send hours
        const settings = seq.settings;
        const currentHour = new Date().getHours();
        if (
          currentHour < settings.send_hours_start ||
          currentHour >= settings.send_hours_end
        ) {
          console.log(
            `Skipping enrollment ${enrollment.id}: outside send hours`,
          );
          continue;
        }

        // Check if weekend
        const dayOfWeek = new Date().getDay();
        if (
          !settings.send_on_weekends && (dayOfWeek === 0 || dayOfWeek === 6)
        ) {
          console.log(
            `Skipping enrollment ${enrollment.id}: weekend sending disabled`,
          );
          continue;
        }

        // Get the next step
        const nextStepOrder = enrollment.current_step + 1;
        const { data: step, error: stepError } = await supabase
          .from("sequence_steps")
          .select("*")
          .eq("sequence_id", enrollment.sequence_id)
          .eq("step_order", nextStepOrder)
          .eq("is_active", true)
          .single();

        if (stepError || !step) {
          await completarInscricao(supabase, enrollment);
          continue;
        }

        const stepData = step as SequenceStep;

        // Check trigger condition based on previous step execution
        if (
          enrollment.current_step > 0 &&
          (await pularPorGatilho(supabase, enrollment, stepData))
        ) {
          console.log(
            `Skipping step ${stepData.id} due to trigger condition: ${stepData.trigger_condition}`,
          );
          // Move to next step
          await moveToNextStep(
            supabase,
            enrollment,
            stepData,
            enrollment.sequence_id,
          );
          continue;
        }

        // Replace variables in subject and body, then sanitize HTML
        const subject = replaceVariables(stepData.subject, enrollment);
        // Create tracking for this email
        const trackingId = crypto.randomUUID();

        await supabase.from("tracked_emails").insert({
          tracking_id: trackingId,
          delivery_status: "pending",
          user_id: enrollment.user_id,
          recipient_email: enrollment.contact_email,
          subject: subject,
          metadata: {
            sequence_id: enrollment.sequence_id,
            step_id: stepData.id,
            enrollment_id: enrollment.id,
            step_order: stepData.step_order,
          },
        });

        // Sem chamada ao provedor aqui: o passo nao foi enviado e nao pode constar como enviado.
        await supabase
          .from("sequence_step_executions")
          .insert(
            linhaExecucaoPasso(
              {
                enrollment_id: enrollment.id,
                step_id: stepData.id,
                tracking_id: trackingId,
              },
              {
                enviado: false,
                provedorMessageId: null,
                motivo: MOTIVO_SEM_ENVIO.SEM_PROVEDOR,
              },
            ),
          );

        // Move enrollment to next step
        await moveToNextStep(
          supabase,
          enrollment,
          stepData,
          enrollment.sequence_id,
        );

        console.log(
          `Step ${stepData.step_order} for enrollment ${enrollment.id} not sent: ${MOTIVO_SEM_ENVIO.SEM_PROVEDOR}`,
        );
        processedCount++;
      } catch (err) {
        console.error(`Error processing enrollment ${enrollment.id}:`, err);
        errorCount++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        processed: processedCount,
        sent: 0,
        errors: errorCount,
        message:
          `Processed ${processedCount} enrollments without sending (provider not called) with ${errorCount} errors`,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error: unknown) {
    console.error("Error in process-sequences:", error);
    const errorMessage = error instanceof Error
      ? error.message
      : "Unknown error";
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
}

if (import.meta.main) {
  Deno.serve((req) => handler(req));
}

function evaluateTriggerCondition(
  condition: string,
  prevExecution: StepExecution,
): boolean {
  switch (condition) {
    case "if_not_opened":
      return !!prevExecution.opened_at; // Skip if opened
    case "if_opened":
      return !prevExecution.opened_at; // Skip if NOT opened
    case "if_not_clicked":
      return !!prevExecution.clicked_at; // Skip if clicked
    case "if_clicked":
      return !prevExecution.clicked_at; // Skip if NOT clicked
    case "always":
    default:
      return false; // Don't skip
  }
}

function replaceVariables(
  text: string,
  enrollment: SequenceEnrollment,
): string {
  return text
    .replace(/\{\{name\}\}/g, enrollment.contact_name || "")
    .replace(/\{\{email\}\}/g, enrollment.contact_email)
    .replace(
      /\{\{first_name\}\}/g,
      enrollment.contact_name?.split(" ")[0] || "",
    );
}

async function moveToNextStep(
  supabase: SupabaseClient,
  enrollment: SequenceEnrollment,
  currentStep: SequenceStep,
  sequenceId: string,
): Promise<void> {
  // Get next step to calculate delay
  const { data: nextStep } = await supabase
    .from("sequence_steps")
    .select("delay_days, delay_hours")
    .eq("sequence_id", sequenceId)
    .eq("step_order", currentStep.step_order + 1)
    .single();

  let nextStepAt: string | null = null;
  if (nextStep) {
    const next = new Date();
    next.setDate(next.getDate() + (nextStep.delay_days || 0));
    next.setHours(next.getHours() + (nextStep.delay_hours || 0));
    nextStepAt = next.toISOString();
  }

  await supabase
    .from("sequence_enrollments")
    .update({
      current_step: currentStep.step_order,
      next_step_at: nextStepAt,
    })
    .eq("id", enrollment.id);
}
