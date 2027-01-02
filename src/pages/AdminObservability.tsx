import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { adminRpc } from '@/lib/admin-rpc';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NavigationHeader } from '@/components/navigation/NavigationHeader';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Database,
  Clock,
  AlertTriangle,
  Gauge,
  RefreshCw,
  Server,
  TrendingDown,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';
import { IndexUsageDashboard } from '@/components/admin/IndexUsageDashboard';
import { IndexAdvisorPanel } from '@/components/admin/IndexAdvisorPanel';
import { IndexLifecyclePanel } from '@/components/admin/IndexLifecyclePanel';
import { IndexRestorePanel } from '@/components/admin/IndexRestorePanel';
import { SystemHealthScoreCard } from '@/components/admin/SystemHealthScoreCard';
import { ErrorBox } from '@/components/admin/PanelState';
import { HealthScoreSnapshotHistory } from '@/components/admin/HealthScoreSnapshotHistory';
import { WebhookCircuitDashboard } from '@/components/admin/WebhookCircuitDashboard';
import { WebhookFailureRatesTable } from '@/components/admin/WebhookFailureRatesTable';
import { WebhookRetryHistoryTable } from '@/components/admin/WebhookRetryHistoryTable';
import { CriticalAlertsPanel } from '@/components/admin/CriticalAlertsPanel';
import { RlsCanaryPanel } from '@/components/admin/RlsCanaryPanel';
import { SecurityPosturePanel } from '@/components/admin/SecurityPosturePanel';
import { DatabaseMaintenancePanel } from '@/components/admin/DatabaseMaintenancePanel';
import { matchFirst } from '@/lib/variant';
import { ErrorState } from '@/components/ui/error-state';
import type {
  AlertSanityCheck,
  CronFailureRow,
  CronStatusRow,
  OpsDashboard,
  QueryRegressionRow,
  Severity,
  TableBloatRow,
} from '@/types/observability';

function sevBadge(sev: Severity) {
  const map: Record<Severity, string> = {
    ok: 'bg-success/15 text-success-strong border-success/30',
    warning: 'bg-warning/15 text-warning-strong border-warning/30',
    critical: 'bg-destructive/15 text-destructive border-destructive/30',
  };
  return (
    <Badge variant="outline" className={map[sev]}>
      {sev.toUpperCase()}
    </Badge>
  );
}

/** Zero ocorrências = ok, poucas = atenção, muitas = crítico. */
function severityFromCount(n: number): Severity {
  if (n === 0) return 'ok';
  return n < 5 ? 'warning' : 'critical';
}

/** Job inativo ou com última execução falha é crítico. */
function cronSeverity(job: CronStatusRow): Severity {
  if (!job.active || job.last_status === 'failed') return 'critical';
  return job.last_status === 'succeeded' ? 'ok' : 'warning';
}

/** Bloat acima de 30% exige VACUUM FULL; acima de 15% é observação. */
function bloatSeverity(pct: number): Severity {
  if (pct >= 30) return 'critical';
  return pct >= 15 ? 'warning' : 'ok';
}

const SECOES = ['resumo', 'rotinas', 'webhooks', 'banco', 'indices', 'seguranca'] as const;
type Secao = (typeof SECOES)[number];

const ROTULOS_SECAO: Record<Secao, string> = {
  resumo: 'Resumo',
  rotinas: 'Rotinas',
  webhooks: 'Webhooks',
  banco: 'Banco',
  indices: 'Índices',
  seguranca: 'Segurança',
};

export default function AdminObservability() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const secaoParam = searchParams.get('secao');
  const secao: Secao = SECOES.includes(secaoParam as Secao) ? (secaoParam as Secao) : 'resumo';

  const mudarSecao = (valor: string) => {
    const proximo = new URLSearchParams(searchParams);
    if (valor === 'resumo') {
      proximo.delete('secao');
    } else {
      proximo.set('secao', valor);
    }
    setSearchParams(proximo, { replace: true });
  };

  const {
    data: isAdmin,
    isLoading: checkingAdmin,
    isError: isAdminError,
    refetch: refetchAdmin,
    isFetching: isRefetchingAdmin,
  } = useQuery({
    queryKey: ['isAdmin', user?.id],
    queryFn: async () => {
      if (!user?.id) return false;
      const { data, error } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
      if (error) throw error;
      return !!data;
    },
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (!checkingAdmin && isAdmin === false) {
      toast.error('Acesso restrito a administradores');
      navigate('/dashboard');
    }
  }, [isAdmin, checkingAdmin, navigate]);

  const opsDashboard = useQuery({
    queryKey: ['admin_ops_dashboard', refreshKey],
    queryFn: () => adminRpc<OpsDashboard>('admin_ops_dashboard'),
    enabled: !!isAdmin,
    staleTime: 30_000,
  });

  const cronStatus = useQuery({
    queryKey: ['admin_cron_status', refreshKey],
    queryFn: async () => {
      const { data, error } = await supabase.from('admin_cron_status' as never).select('*');
      if (error) throw error;
      return (data ?? []) as unknown as CronStatusRow[];
    },
    enabled: !!isAdmin,
    staleTime: 30_000,
  });

  const bloat = useQuery({
    queryKey: ['admin_table_bloat', refreshKey],
    queryFn: () => adminRpc<TableBloatRow[]>('admin_table_bloat'),
    enabled: !!isAdmin,
    staleTime: 60_000,
  });

  const regressions = useQuery({
    queryKey: ['admin_query_regressions', refreshKey],
    queryFn: () =>
      adminRpc<QueryRegressionRow[]>('admin_query_regressions', { _threshold_pct: 50 }),
    enabled: !!isAdmin,
    staleTime: 60_000,
  });

  const dlq = useQuery({
    queryKey: ['admin_list_cron_failures', refreshKey],
    queryFn: () => adminRpc<CronFailureRow[]>('admin_list_cron_failures', { _limit: 50 }),
    enabled: !!isAdmin,
    staleTime: 30_000,
  });

  const sanity = useQuery({
    queryKey: ['admin_alert_sanity_check', refreshKey],
    queryFn: () => adminRpc<AlertSanityCheck>('admin_alert_sanity_check'),
    enabled: !!isAdmin,
    staleTime: 30_000,
  });

  const dsarSla = useQuery({
    queryKey: ['admin_dsar_sla_misses', refreshKey],
    queryFn: () => adminRpc<number>('count_dsar_sla_misses'),
    enabled: !!isAdmin,
    staleTime: 30_000,
  });

  const handleReplay = async (id: string) => {
    try {
      await adminRpc('admin_replay_cron_failure', { _failure_id: id });
      toast.success('Falha reenfileirada para reprocessamento');
      dlq.refetch();
    } catch (e) {
      toast.error(`Falha ao reprocessar: ${e instanceof Error ? e.message : 'erro'}`);
    }
  };

  if (isAdminError) {
    return (
      <div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6">
        <ErrorState
          title="Não foi possível conferir seu acesso"
          description="Verifique a conexão e tente de novo."
          isRetrying={isRefetchingAdmin}
          onRetry={() => refetchAdmin()}
        />
      </div>
    );
  }

  if (checkingAdmin || !isAdmin) {
    return (
      <div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const ops = opsDashboard.data;
  const conn = ops?.connections;
  const strag = ops?.default_partition_stragglers;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6">
        <NavigationHeader
          title="Observabilidade"
          description="Painel unificado de saúde do banco, cron jobs e performance de queries."
          fallbackPath="/dashboard"
          actions={
            <Button variant="outline" size="sm" onClick={() => setRefreshKey((k) => k + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Atualizar
            </Button>
          }
        />

        {/* Overview cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Database className="h-4 w-4" /> Tamanho do banco
              </CardDescription>
              <CardTitle>
                {matchFirst(
                  [
                    [opsDashboard.isError, () => <span className="text-sm font-normal">—</span>],
                    [opsDashboard.isLoading, () => <Skeleton className="h-8 w-24" />],
                  ],
                  () => ops?.database?.total_size ?? '—'
                )}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Server className="h-4 w-4" /> Conexões ativas
              </CardDescription>
              <CardTitle>
                {matchFirst(
                  [
                    [opsDashboard.isError, () => <span className="text-sm font-normal">—</span>],
                    [opsDashboard.isLoading, () => <Skeleton className="h-8 w-16" />],
                  ],
                  () => `${conn?.active ?? 0}/${conn?.total ?? 0}`
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {opsDashboard.isError
                ? 'Não foi possível carregar'
                : `idle: ${conn?.idle ?? 0} · idle_in_tx: ${conn?.idle_in_tx ?? 0}`}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Clock className="h-4 w-4" /> Cron jobs (fuxico-*)
              </CardDescription>
              <CardTitle>
                {matchFirst(
                  [
                    [cronStatus.isError, () => <span className="text-sm font-normal">—</span>],
                    [cronStatus.isLoading, () => <Skeleton className="h-8 w-16" />],
                  ],
                  () => cronStatus.data?.length ?? 0
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {cronStatus.isError
                ? 'Não foi possível carregar'
                : `falhas recentes: ${
                    cronStatus.data?.filter((c) => c.last_status && c.last_status !== 'succeeded')
                      .length ?? 0
                  }`}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4" /> Regressões (24h, ≥50%)
              </CardDescription>
              <CardTitle>
                {matchFirst(
                  [
                    [regressions.isError, () => <span className="text-sm font-normal">—</span>],
                    [regressions.isLoading, () => <Skeleton className="h-8 w-16" />],
                  ],
                  () => regressions.data?.length ?? 0
                )}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Health Score global */}
        <SystemHealthScoreCard />

        <Tabs value={secao} onValueChange={mudarSecao}>
          <TabsList className="flex h-auto w-full flex-wrap items-center justify-start gap-1">
            {SECOES.map((s) => (
              <TabsTrigger key={s} value={s}>
                {ROTULOS_SECAO[s]}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="resumo" className="mt-6 space-y-6">
            {/* Compliance LGPD */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5" /> DSAR fora do prazo (LGPD)
                  {!dsarSla.isLoading && !dsarSla.isError && sevBadge(dsarSla.data ? 'critical' : 'ok')}
                </CardTitle>
                <CardDescription>
                  Solicitações de exportação ou exclusão de dados pessoais cujo prazo legal de 15 dias
                  já venceu. Qualquer valor acima de zero exige tratativa imediata.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dsarSla.isError ? (
                  <ErrorBox
                    label="DSAR fora do prazo"
                    error={dsarSla.error}
                    onRetry={() => dsarSla.refetch()}
                  />
                ) : dsarSla.isLoading ? (
                  <Skeleton className="h-9 w-24" />
                ) : (
                  <p className="text-2xl font-semibold tabular-nums">{dsarSla.data ?? 0}</p>
                )}
              </CardContent>
            </Card>
            {/* Sanity Check */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5" /> Sanity Check (24h)
                </CardTitle>
                <CardDescription>
                  Saúde consolidada de alertas, fila DLQ e envios agendados travados.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sanity.isError ? (
                  <ErrorBox
                    label="Sanity Check"
                    error={sanity.error}
                    onRetry={() => sanity.refetch()}
                  />
                ) : sanity.isLoading ? (
                  <Skeleton className="h-24 w-full" />
                ) : (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
                    {[
                      {
                        label: 'Alertas enviados',
                        value: sanity.data?.alerts_last_24h?.sent ?? 0,
                        ok: 0,
                      },
                      {
                        label: 'Alertas pulados',
                        value: sanity.data?.alerts_last_24h?.skipped ?? 0,
                        ok: 0,
                      },
                      {
                        label: 'Alertas falharam',
                        value: sanity.data?.alerts_last_24h?.failed ?? 0,
                        ok: 0,
                      },
                      { label: 'DLQ pendente', value: sanity.data?.cron_dlq_pending ?? 0, ok: 0 },
                      {
                        label: 'Envios travados',
                        value: sanity.data?.stuck_scheduled_emails ?? 0,
                        ok: 0,
                      },
                    ].map((m) => {
                      const n = Number(m.value);
                      const sev: Severity =
                        m.label === 'Alertas enviados' ? 'ok' : severityFromCount(n);
                      return (
                        <div key={m.label} className="rounded-md border p-3">
                          <div className="text-xs text-muted-foreground">{m.label}</div>
                          <div className="mt-1 flex items-center justify-between">
                            <span className="text-xl font-semibold">{n}</span>
                            {sevBadge(sev)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Auditoria — snapshots do Health Score */}
            <HealthScoreSnapshotHistory />

            {/* Alertas críticos consolidados */}
            <CriticalAlertsPanel />
          </TabsContent>

          <TabsContent value="rotinas" className="mt-6 space-y-6">
            {/* Cron Jobs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" /> Cron Jobs
                </CardTitle>
                <CardDescription>Status consolidado de todos os jobs fuxico-*</CardDescription>
              </CardHeader>
              <CardContent>
                {cronStatus.isError ? (
                  <ErrorBox
                    label="Cron Jobs"
                    error={cronStatus.error}
                    onRetry={() => cronStatus.refetch()}
                  />
                ) : cronStatus.isLoading ? (
                  <Skeleton className="h-40 w-full" />
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Job</TableHead>
                          <TableHead>Schedule</TableHead>
                          <TableHead>Ativo</TableHead>
                          <TableHead>Último status</TableHead>
                          <TableHead>Última execução</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(cronStatus.data ?? []).map((job) => {
                          const sev = cronSeverity(job);
                          return (
                            <TableRow key={job.jobname}>
                              <TableCell className="font-mono text-xs">{job.jobname}</TableCell>
                              <TableCell className="font-mono text-xs">{job.schedule}</TableCell>
                              <TableCell>{job.active ? '✅' : '❌'}</TableCell>
                              <TableCell>{sevBadge(sev)}</TableCell>
                              <TableCell className="text-xs text-muted-foreground">
                                {job.last_run_at
                                  ? new Date(job.last_run_at).toLocaleString('pt-BR')
                                  : '—'}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                        {(cronStatus.data ?? []).length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground">
                              Nenhum job encontrado
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Dead Letter Queue — Falhas de cron */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" /> Dead Letter Queue (cron)
                </CardTitle>
                <CardDescription>
                  Falhas de execução HTTP dos cron jobs. Use "Reprocessar" para reenfileirar
                  manualmente.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {matchFirst(
                  [
                    [
                      dlq.isError,
                      () => (
                        <ErrorBox
                          label="Dead Letter Queue"
                          error={dlq.error}
                          onRetry={() => dlq.refetch()}
                        />
                      ),
                    ],
                    [dlq.isLoading, () => <Skeleton className="h-24 w-full" />],
                    [
                      !dlq.data || dlq.data.length === 0,
                      () => (
                        <p className="text-sm text-muted-foreground">Nenhuma falha registrada. 🎉</p>
                      ),
                    ],
                  ],
                  () => (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Job</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Tentativas</TableHead>
                            <TableHead>Erro</TableHead>
                            <TableHead>Quando</TableHead>
                            <TableHead>Ação</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(dlq.data ?? []).map((f) => (
                            <TableRow key={f.id}>
                              <TableCell className="font-mono text-xs">{f.job_name}</TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    f.status_code && f.status_code < 500 ? 'secondary' : 'destructive'
                                  }
                                >
                                  {f.status_code ?? 'ERR'}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">{f.attempts}</TableCell>
                              <TableCell
                                className="max-w-md truncate text-xs"
                                title={f.error_message ?? undefined}
                              >
                                {f.error_message ?? '—'}
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground">
                                {new Date(f.created_at).toLocaleString('pt-BR')}
                              </TableCell>
                              <TableCell>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={!!f.replayed_at}
                                  onClick={() => handleReplay(f.id)}
                                >
                                  {f.replayed_at ? 'Reprocessado' : 'Reprocessar'}
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="webhooks" className="mt-6 space-y-6">
            {/* Circuit breakers de webhooks */}
            <WebhookCircuitDashboard />

            {/* Taxas de falha por webhook (24h/7d) */}
            <WebhookFailureRatesTable />

            {/* Histórico de retries */}
            <WebhookRetryHistoryTable />
          </TabsContent>

          <TabsContent value="banco" className="mt-6 space-y-6">
            {/* Saúde do banco, integridade de dados e locks bloqueantes */}
            <DatabaseMaintenancePanel />

            {/* Query Regressions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5" /> Regressões de Queries
                </CardTitle>
                <CardDescription>
                  Queries cujo tempo médio piorou ≥ 50% nas últimas 24h comparado à baseline.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {matchFirst(
                  [
                    [
                      regressions.isError,
                      () => (
                        <ErrorBox
                          label="Regressões de Queries"
                          error={regressions.error}
                          onRetry={() => regressions.refetch()}
                        />
                      ),
                    ],
                    [regressions.isLoading, () => <Skeleton className="h-40 w-full" />],
                    [
                      (regressions.data ?? []).length === 0,
                      () => (
                        <p className="py-6 text-center text-sm text-muted-foreground">
                          ✨ Nenhuma regressão detectada.
                        </p>
                      ),
                    ],
                  ],
                  () => (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Query</TableHead>
                            <TableHead className="text-right">Atual (ms)</TableHead>
                            <TableHead className="text-right">Baseline (ms)</TableHead>
                            <TableHead className="text-right">Δ %</TableHead>
                            <TableHead className="text-right">Chamadas</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(regressions.data ?? []).map((r) => (
                            <TableRow key={r.queryid}>
                              <TableCell className="max-w-md truncate font-mono text-xs">
                                {r.query_text}
                              </TableCell>
                              <TableCell className="text-right">{r.current_mean_ms}</TableCell>
                              <TableCell className="text-right text-muted-foreground">
                                {r.baseline_mean_ms}
                              </TableCell>
                              <TableCell className="text-right">
                                {sevBadge(r.regression_pct >= 200 ? 'critical' : 'warning')}
                                <span className="ml-2 font-semibold">+{r.regression_pct}%</span>
                              </TableCell>
                              <TableCell className="text-right">{r.current_calls}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )
                )}
              </CardContent>
            </Card>

            {/* Table Bloat */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gauge className="h-5 w-5" /> Bloat de Tabelas
                </CardTitle>
                <CardDescription>Top 50 tabelas com maior número de dead tuples.</CardDescription>
              </CardHeader>
              <CardContent>
                {bloat.isError ? (
                  <ErrorBox label="Bloat de Tabelas" error={bloat.error} onRetry={() => bloat.refetch()} />
                ) : bloat.isLoading ? (
                  <Skeleton className="h-40 w-full" />
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tabela</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead className="text-right">Bloat</TableHead>
                          <TableHead className="text-right">Ratio</TableHead>
                          <TableHead className="text-right">Live</TableHead>
                          <TableHead className="text-right">Dead</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(bloat.data ?? []).slice(0, 15).map((t) => (
                          <TableRow key={t.table_name}>
                            <TableCell className="font-mono text-xs">{t.table_name}</TableCell>
                            <TableCell className="text-right">{t.total_size}</TableCell>
                            <TableCell className="text-right">{t.bloat_size}</TableCell>
                            <TableCell className="text-right">
                              {sevBadge(bloatSeverity(t.bloat_ratio_pct))}
                              <span className="ml-2">{t.bloat_ratio_pct}%</span>
                            </TableCell>
                            <TableCell className="text-right">{t.live_rows}</TableCell>
                            <TableCell className="text-right">{t.dead_rows}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Partition Stragglers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" /> Partições Default (stragglers)
                </CardTitle>
                <CardDescription>
                  Linhas que caíram na partição default (deveriam ser 0).
                </CardDescription>
              </CardHeader>
              <CardContent>
                {opsDashboard.isError ? (
                  <ErrorBox
                    label="Partições Default"
                    error={opsDashboard.error}
                    onRetry={() => opsDashboard.refetch()}
                  />
                ) : null}
                {!opsDashboard.isError && (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {strag &&
                    Object.entries(strag).map(([k, v]) => {
                      const n = Number(v ?? 0);
                      const sev: Severity = matchFirst(
                        [
                          [n === 0, () => 'ok'],
                          [n < 100, () => 'warning'],
                        ],
                        () => 'critical'
                      );
                      return (
                        <div
                          key={k}
                          className="flex items-center justify-between rounded-md border p-3"
                        >
                          <span className="font-mono text-xs">{k}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{n}</span>
                            {sevBadge(sev)}
                          </div>
                        </div>
                      );
                    })}
                </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="indices" className="mt-6 space-y-6">
            {/* Index Advisor */}
            <IndexAdvisorPanel />

            {/* Índices ociosos, candidatos a drop e análise de impacto */}
            <IndexLifecyclePanel />

            {/* Índices removidos com possibilidade de restore */}
            <IndexRestorePanel />

            {/* Dashboard de uso de índices */}
            <IndexUsageDashboard />
          </TabsContent>

          <TabsContent value="seguranca" className="mt-6 space-y-6">
            {/* Auditoria de RLS: leitura e escrita como usuário comum, com rollback */}
            <RlsCanaryPanel />

            {/* Postura de segurança e schema: PII órfã, drift, pool, JWKS, arquivamentos */}
            <SecurityPosturePanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
