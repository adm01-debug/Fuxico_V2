import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders } from '../_shared/cors.ts';
import { createLogger } from '../_shared/logger.ts';
import { verifyCronRequest, cronAuthStatus, cronAuthError } from '../_shared/cron-auth.ts';
import { enviarPeloProvedor, MOTIVO_SEM_ENVIO, type DecisaoEnvio } from '../_shared/email-envio.ts';

const log = createLogger('process-scheduled-reports');

type AdminClient = SupabaseClient<any>;

export async function handler(req: Request, supabaseOverride?: AdminClient): Promise<Response> {
  const corsHeaders = getCorsHeaders(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  // SECURITY: apenas o pg_cron, com o token de internal_config, pode disparar
  // o envio de relatorios. Antes o guard aceitava qualquer header Authorization
  // e, sem CRON_SECRET configurado, nem era avaliado.
  const supabase =
    supabaseOverride ??
    createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

  const cronAuth = await verifyCronRequest(req, supabase);
  if (cronAuth !== 'ok') {
    return new Response(JSON.stringify({ error: cronAuthError(cronAuth) }), {
      status: cronAuthStatus(cronAuth),
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    // Find reports due to be sent
    const { data: dueReports, error: fetchError } = await supabase
      .from('scheduled_reports')
      .select('*')
      .eq('enabled', true)
      .lte('next_send_at', new Date().toISOString());

    if (fetchError) {
      log.error('Failed to fetch due reports', fetchError);
      return new Response(JSON.stringify({ error: 'Database error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    log.info(`Found ${dueReports?.length || 0} reports to process`);

    const results = [];

    for (const report of dueReports || []) {
      try {
        // Get user's tracking stats
        const { data: stats } = await supabase.rpc('get_user_tracking_stats', {
          p_user_id: report.user_id,
        });

        const statsData = stats?.[0] || {
          total_emails: 0,
          total_opens: 0,
          total_clicks: 0,
          total_bounces: 0,
          open_rate: 0,
          click_rate: 0,
          bounce_rate: 0,
        };

        // Build report content
        const reportContent = buildReportContent(report, statsData);

        // Send via email using Resend if configured
        const decisoes = await enviarRelatorio(
          report,
          reportContent,
          Deno.env.get('RESEND_API_KEY')
        );
        const enviados = decisoes.filter((d) => d.enviado && d.provedorMessageId);
        const ultimoId =
          enviados.length > 0 ? enviados[enviados.length - 1].provedorMessageId : null;
        const motivo = decisoes.find((d) => !d.enviado)?.motivo ?? undefined;

        // Calculate next send time
        const nextSend = calculateNextSend(report.report_type);

        if (enviados.length > 0 && ultimoId) {
          results.push(await registrarEnvio(supabase, report, decisoes, ultimoId, nextSend));
        } else {
          // Nada saiu: nao grava data de envio, id nem notificacao de enviado.
          results.push({
            id: report.id,
            status: 'not_sent',
            sent: 0,
            not_sent: decisoes.length,
            motivo,
          });
        }
      } catch (e) {
        log.error(`Error processing report ${report.id}`, e);
        results.push({ id: report.id, status: 'error', error: String(e) });
      }
    }

    return new Response(JSON.stringify({ processed: results.length, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    log.error('Process scheduled reports error', error);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
}

if (import.meta.main) serve((req) => handler(req));

async function enviarRelatorio(
  report: { name: string; report_type: string; format: string; recipients: string[] | null },
  reportContent: string,
  resendKey: string | undefined
): Promise<DecisaoEnvio[]> {
  if (report.format !== 'email') {
    return [
      { enviado: false, provedorMessageId: null, motivo: MOTIVO_SEM_ENVIO.FORMATO_NAO_EMAIL },
    ];
  }
  if (!report.recipients || report.recipients.length === 0) {
    return [{ enviado: false, provedorMessageId: null, motivo: MOTIVO_SEM_ENVIO.SEM_DESTINATARIO }];
  }
  if (!resendKey) {
    return [{ enviado: false, provedorMessageId: null, motivo: MOTIVO_SEM_ENVIO.SEM_CHAVE }];
  }
  const decisoes: DecisaoEnvio[] = [];
  for (const recipient of report.recipients) {
    const { decisao } = await enviarPeloProvedor('https://api.resend.com/emails', resendKey, {
      from: 'FUXICO Reports <reports@resend.dev>',
      to: recipient,
      // eslint-disable-next-line sonarjs/no-nested-conditional -- readable period selector
      subject: `📊 ${report.name} - Relatório ${report.report_type === 'daily' ? 'Diário' : report.report_type === 'weekly' ? 'Semanal' : 'Mensal'}`,
      html: reportContent,
    });
    if (!decisao.enviado) log.error(`Failed to send to ${recipient}: ${decisao.motivo}`);
    decisoes.push(decisao);
  }
  return decisoes;
}

async function registrarEnvio(
  supabase: AdminClient,
  report: { id: string; user_id: string; name: string; recipients: string[] | null },
  decisoes: DecisaoEnvio[],
  ultimoId: string,
  nextSend: string
) {
  const enviados = decisoes.filter((d) => d.enviado && d.provedorMessageId);
  const motivo = decisoes.find((d) => !d.enviado)?.motivo ?? undefined;
  // So grava "enviado" (data, id do provedor, proximo envio e notificacao) com aceite comprovado do provedor.
  const agora = new Date().toISOString();
  // Reivindica a linha ainda nao comprovada: outro processamento concorrente nao sobrescreve id ja gravado nem re-notifica.
  const { data: atualizadas, error: updateError } = await supabase
    .from('scheduled_reports')
    .update({
      last_sent_at: agora,
      last_provider_message_id: ultimoId,
      next_send_at: nextSend,
      updated_at: agora,
    })
    .eq('id', report.id)
    .is('last_provider_message_id', null)
    .select('id');

  if (updateError) {
    log.error(`Falha ao gravar envio do relatorio ${report.id}`, updateError);
    return {
      id: report.id,
      status: 'error',
      error: String(updateError),
      sent: enviados.length,
      not_sent: decisoes.length - enviados.length,
      motivo,
    };
  }
  if ((atualizadas?.length ?? 0) === 0) {
    return {
      id: report.id,
      status: 'skipped_duplicate',
      sent: 0,
      not_sent: decisoes.length,
      motivo: MOTIVO_SEM_ENVIO.RECUSA,
    };
  }
  // Create notification
  await supabase.from('notification_history').insert({
    user_id: report.user_id,
    type: 'report_sent',
    severity: 'info',
    title: 'Relatório enviado',
    message: `O relatório "${report.name}" foi processado e enviado com sucesso.`,
    metadata: {
      report_id: report.id,
      recipients: report.recipients,
      provider_message_ids: enviados.map((d) => d.provedorMessageId),
    },
  });
  log.info(`Report ${report.id} processed successfully`);
  return {
    id: report.id,
    status: enviados.length === decisoes.length ? 'sent' : 'partial',
    sent: enviados.length,
    not_sent: decisoes.length - enviados.length,
    provider_message_id: ultimoId,
    motivo,
  };
}

function calculateNextSend(reportType: string): string {
  const now = new Date();
  switch (reportType) {
    case 'daily':
      now.setDate(now.getDate() + 1);
      now.setHours(8, 0, 0, 0);
      break;
    case 'weekly':
      now.setDate(now.getDate() + (7 - now.getDay() + 1));
      now.setHours(8, 0, 0, 0);
      break;
    case 'monthly':
      now.setMonth(now.getMonth() + 1);
      now.setDate(1);
      now.setHours(8, 0, 0, 0);
      break;
  }
  return now.toISOString();
}

interface StatsData {
  total_emails: number;
  total_opens: number;
  total_clicks: number;
  total_bounces: number;
  open_rate: number;
  click_rate: number;
  bounce_rate: number;
}

function buildReportContent(
  report: { name: string; report_type: string; metrics: string[] },
  stats: StatsData
): string {
  const metricsHtml = report.metrics
    .map((metric) => {
      switch (metric) {
        case 'emails_sent':
          return `<tr><td>📧 Emails Enviados</td><td><strong>${stats.total_emails}</strong></td></tr>`;
        case 'opens':
          return `<tr><td>👁 Aberturas</td><td><strong>${stats.total_opens}</strong> (${stats.open_rate}%)</td></tr>`;
        case 'clicks':
          return `<tr><td>🖱 Cliques</td><td><strong>${stats.total_clicks}</strong> (${stats.click_rate}%)</td></tr>`;
        case 'bounce_rate':
          return `<tr><td>⚠️ Bounces</td><td><strong>${stats.total_bounces}</strong> (${stats.bounce_rate}%)</td></tr>`;
        default:
          return '';
      }
    })
    .join('');

  const PERIOD_LABELS: Record<string, string> = {
    daily: 'Diário',
    weekly: 'Semanal',
    monthly: 'Mensal',
  };
  const periodLabel = PERIOD_LABELS[report.report_type] ?? 'Mensal';

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #333; border-bottom: 2px solid #6366f1; padding-bottom: 10px;">
        📊 ${report.name}
      </h1>
      <p style="color: #666;">Relatório ${periodLabel} - ${new Date().toLocaleDateString('pt-BR')}</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background: #f8f9fa;">
            <th style="text-align: left; padding: 12px; border-bottom: 1px solid #dee2e6;">Métrica</th>
            <th style="text-align: left; padding: 12px; border-bottom: 1px solid #dee2e6;">Valor</th>
          </tr>
        </thead>
        <tbody>${metricsHtml}</tbody>
      </table>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">
        Gerado automaticamente pelo FUXICO Email Tracking Pro
      </p>
    </div>
  `;
}
