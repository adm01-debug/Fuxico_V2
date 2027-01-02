import { memo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Mail, FileText, TrendingUp, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTrackingStats } from '@/features/tracking/hooks/use-tracking';
import { useScheduledReports } from '@/hooks/use-scheduled-reports';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { CreateReportDialog } from './reports/CreateReportDialog';
import { metricOptions } from './reports/report-metric-options';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { Plus, ChevronDown } from 'lucide-react';

function ReportsTabBase() {
  const {
    reports = [],
    isLoading,
    isError: reportsError,
    isFetching: reportsFetching,
    refetch: refetchReports,
    createReport,
    toggleEnabled,
    addRecipient,
    removeRecipient,
    deleteReport,
  } = useScheduledReports();
  const [recipientsByReport, setRecipientsByReport] = useState<Record<string, string>>({});
  const [expandedReports, setExpandedReports] = useState<Record<string, boolean>>({});
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<(typeof reports)[number] | null>(null);
  const [recipientToRemove, setRecipientToRemove] = useState<{ reportId: string; email: string; reportName: string } | null>(null);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleToggleReport = (id: string, currentEnabled: boolean) => {
    toggleEnabled.mutate({ id, enabled: !currentEnabled });
  };

  const handleAddRecipient = (reportId: string) => {
    const email = recipientsByReport[reportId] ?? '';
    if (!email || !email.includes('@')) {
      toast.error('Email inválido');
      return;
    }
    addRecipient.mutate({ id: reportId, email });
    setRecipientsByReport((prev) => ({ ...prev, [reportId]: '' }));
  };

  const handleRemoveRecipient = (reportId: string, email: string) => {
    setRecipientToRemove({ reportId, email, reportName: reports.find((r) => r.id === reportId)?.name ?? '' });
  };

  const typeLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    daily: { label: 'Diário', icon: <Clock className="h-4 w-4" /> },
    weekly: { label: 'Semanal', icon: <Calendar className="h-4 w-4" /> },
    monthly: { label: 'Mensal', icon: <Calendar className="h-4 w-4" /> },
  };

  const formatLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    email: { label: 'Email', icon: <Mail className="h-4 w-4" /> },
    pdf: { label: 'PDF', icon: <FileText className="h-4 w-4" /> },
    csv: { label: 'CSV', icon: <TrendingUp className="h-4 w-4" /> },
  };

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    isFetching: statsFetching,
    refetch: refetchStats,
  } = useTrackingStats();
  const statsFailed = statsError || (!statsLoading && !stats);

  if (isLoading) {
    return (
      <div className="space-y-6" role="region" aria-label="Relatórios e Estatísticas">
        <Card role="article">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Visão Geral */}
      <Card role="article">
        <CardHeader>
          <div>
            <CardTitle>Visão Geral</CardTitle>
            <CardDescription>Resumo dos dados de rastreamento</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-center md:grid-cols-4">
            {statsLoading ? (
              <>
                {["Emails rastreados", "Aberturas registradas", "Cliques registrados", "Registros no período"].map((label) => (
                  <div key={label} className="rounded-lg bg-muted/50 p-4">
                    <Skeleton className="mx-auto h-8 w-16" />
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </>
            ) : statsFailed ? (
              <>
                {["Emails rastreados", "Aberturas registradas", "Cliques registrados", "Registros no período"].map((label) => (
                  <div key={label} className="rounded-lg bg-muted/50 p-4">
                    <p className="text-2xl font-bold">—</p>
                    <p className="text-xs text-muted-foreground">Não carregou</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </>
            ) : (
              <>
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-2xl font-bold text-primary">{stats?.totalEmails ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Emails rastreados</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-2xl font-bold text-success-strong">{stats?.totalOpens ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Aberturas registradas</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-2xl font-bold text-info-strong">{stats?.totalClicks ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Cliques registrados</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-2xl font-bold">{stats?.totalEmails ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Registros no período</p>
                </div>
              </>
            )}
          </div>
          {statsFailed && (
            <ErrorState
              title="Não foi possível carregar as estatísticas"
              description="Verifique sua conexão e tente de novo."
              isRetrying={statsFetching}
              onRetry={() => void refetchStats()}
              className="mt-4"
            />
          )}
        </CardContent>
      </Card>

      {/* Scheduled Reports */}
      <Card role="article">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <CardTitle>Relatórios Agendados</CardTitle>
              <CardDescription>
                Configure relatórios automáticos para receber por email
              </CardDescription>
            </div>
            <CreateReportDialog
              open={isCreateOpen}
              onOpenChange={setIsCreateOpen}
              onCreate={(data) => createReport.mutateAsync(data)}
              isPending={createReport.isPending}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {reportsError ? (
            <ErrorState
              title="Não foi possível carregar os relatórios"
              description="Verifique sua conexão e tente de novo."
              isRetrying={reportsFetching}
              onRetry={() => void refetchReports()}
            />
          ) : !reports || reports.length === 0 ? (
            <EmptyState
              type="reports"
              title="Nenhum relatório agendado"
              description="Configure relatórios automáticos para receber métricas importantes diretamente no seu email."
              action={
                <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Agendar Relatório
                </Button>
              }
            />
          ) : (
            <ul className="divide-y rounded-lg border">
              {reports.map((report) => (
                <li key={report.id}>
                  <div className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <h4 className="truncate font-medium" title={report.name}>
                          {report.name}
                        </h4>
                        <Badge variant="outline" className="shrink-0">
                          {typeLabels[report.report_type]?.label}
                        </Badge>
                        <Badge variant="secondary" className="shrink-0">
                          {formatLabels[report.format]?.label}
                        </Badge>
                        {!report.enabled && (
                          <Badge variant="outline" className="shrink-0">
                            Pausado
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="w-40 text-sm">
                      <span className="text-muted-foreground">Próximo envio: </span>
                      <span className="font-medium">{formatDate(report.next_send_at)}</span>
                    </div>
                    <div className="w-40 text-sm">
                      <span className="text-muted-foreground">Último envio: </span>
                      <span className="font-medium">{formatDate(report.last_sent_at)}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Excluir relatório ${report.name}`}
                        onClick={() => setReportToDelete(report)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                      <Switch
                        checked={report.enabled}
                        aria-label={`${report.enabled ? 'Pausar' : 'Ativar'} relatório ${report.name}`}
                        onCheckedChange={() => handleToggleReport(report.id, report.enabled)}
                      />
                    </div>
                  </div>
                  <Collapsible
                    open={!!expandedReports[report.id]}
                    onOpenChange={(open) =>
                      setExpandedReports((prev) => ({ ...prev, [report.id]: open }))
                    }
                    className="px-4 pb-2"
                  >
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1 px-2 text-xs text-muted-foreground"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                        Ver destinatários ({report.recipients?.length || 0})
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="space-y-3 pb-2">
                      <div>
                        <Label className="text-xs text-muted-foreground">Métricas incluídas:</Label>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {report.metrics.map((m) => (
                            <Badge key={m} variant="secondary" className="text-xs">
                              {metricOptions.find((o) => o.value === m)?.label || m}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Destinatários:</Label>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {report.recipients.map((email) => (
                            <Badge
                              key={email}
                              variant="outline"
                              className="cursor-pointer text-xs hover:bg-destructive/10"
                              onClick={() => handleRemoveRecipient(report.id, email)}
                            >
                              {email} ×
                            </Badge>
                          ))}
                        </div>
                        <div className="mt-2 flex gap-2">
                          <Input
                            placeholder="Adicionar email..."
                            value={recipientsByReport[report.id] ?? ''}
                            onChange={(e) =>
                              setRecipientsByReport((prev) => ({
                                ...prev,
                                [report.id]: e.target.value,
                              }))
                            }
                            className="h-8 text-sm"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAddRecipient(report.id)}
                          >
                            Adicionar
                          </Button>
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card role="article">
        <CardHeader>
          <CardTitle>Estatísticas Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          {reportsError ? (
            <ErrorState
              title="Não foi possível carregar as estatísticas dos relatórios"
              description="Verifique sua conexão e tente de novo."
              isRetrying={reportsFetching}
              onRetry={() => void refetchReports()}
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">{reports.length}</p>
                <p className="text-xs text-muted-foreground">Relatórios configurados</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-success-strong">
                  {reports.filter((r) => r.enabled).length}
                </p>
                <p className="text-xs text-muted-foreground">Ativos</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {reports.reduce((acc, r) => acc + (r.recipients?.length || 0), 0)}
                </p>
                <p className="text-xs text-muted-foreground">Destinatários</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {reports.filter((r) => r.last_sent_at).length}
                </p>
                <p className="text-xs text-muted-foreground">Já enviados</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!reportToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteReport.isPending) setReportToDelete(null);
        }}
        title={`Excluir o relatório ${reportToDelete?.name ?? ''}?`}
        description="O relatório deixa de ser enviado. Não dá para desfazer."
        confirmLabel="Excluir relatório"
        variant="danger"
        isLoading={deleteReport.isPending}
        onConfirm={async () => {
          if (!reportToDelete) return;
          await deleteReport.mutateAsync(reportToDelete.id);
          setReportToDelete(null);
        }}
      />

      <ConfirmDialog
        open={!!recipientToRemove}
        onOpenChange={(open) => {
          if (!open && !removeRecipient.isPending) setRecipientToRemove(null);
        }}
        title={`Remover ${recipientToRemove?.email ?? ''} do relatório ${recipientToRemove?.reportName ?? ''}?`}
        description="O contato deixa de receber este relatório."
        confirmLabel="Remover destinatário"
        variant="danger"
        isLoading={removeRecipient.isPending}
        onConfirm={async () => {
          if (!recipientToRemove) return;
          await removeRecipient.mutateAsync({ id: recipientToRemove.reportId, email: recipientToRemove.email });
          setRecipientToRemove(null);
        }}
      />
    </div>
  );
}

export const ReportsTab = memo(ReportsTabBase);
export default ReportsTab;
