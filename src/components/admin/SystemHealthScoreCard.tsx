import { useEffect, useState, useCallback, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Activity, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { ErrorState } from '@/components/ui/error-state';
import { formatDateTime } from '@/lib/br-formats';

interface HealthResult {
  score: number;
  grade: string;
  breakdown: Record<string, number>;
  computed_at: string;
}

function gradeColor(grade: string) {
  if (grade.startsWith('A')) return 'bg-success/20 text-success-strong';
  if (grade === 'B') return 'bg-info/10/20 text-info-strong';
  if (grade === 'C') return 'bg-warning/20 text-warning-strong';
  return 'bg-destructive/20 text-destructive-strong';
}

const LABELS: Record<string, string> = {
  cron_failures_24h: 'Falhas de cron (24h)',
  cron_failures_7d: 'Falhas de cron (7d)',
  critical_events_24h: 'Alertas críticos (24h)',
  circuits_open: 'Webhooks em circuit open',
  dsar_sla_misses: 'DSAR fora do prazo',
  bloat_alerts_24h: 'Tabelas com bloat (24h)',
  query_regressions_24h: 'Regressões de query (24h)',
  advisor_high_last_run: 'Índices críticos (advisor)',
  retry_queue_depth: 'Fila de reenvio de webhooks',
  rls_canary_failures_24h: 'Falhas do canário RLS (24h)',
  pool_utilization_pct: 'Uso do pool (%)',
  signing_key_age_days: 'Idade da signing key (dias)',
};

function SystemHealthScoreCardBase() {
  const [data, setData] = useState<HealthResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: result, error } = await supabase.rpc('admin_system_health_score');
    setLoading(false);
    if (error) {
      setError(error.message);
      toast.error('Falha ao carregar a pontuação de saúde', { description: error.message });
      return;
    }
    setData(result as unknown as HealthResult);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Pontuação de saúde do sistema
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={load}
          disabled={loading}
          aria-label="Atualizar nota de saúde"
          title="Atualizar nota de saúde"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? (
          <ErrorState
            title="Não foi possível carregar a pontuação de saúde"
            description={error}
            onRetry={load}
            isRetrying={loading}
          />
        ) : data ? (
          <>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold tabular-nums">{data.score.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</span>
              <span className="text-muted-foreground">/ 10</span>
              <Badge className={gradeColor(data.grade)}>Nota {data.grade}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {Object.entries(data.breakdown).map(([k, v]) => (
                <div key={k} className="rounded-lg border p-3">
                  <div className="text-xs text-muted-foreground">{LABELS[k] ?? k}</div>
                  <div className="text-xl font-semibold tabular-nums">{v}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Atualizado em {formatDateTime(data.computed_at)}
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Calculando…</p>
        )}
      </CardContent>
    </Card>
  );
}

export const SystemHealthScoreCard = memo(SystemHealthScoreCardBase);
