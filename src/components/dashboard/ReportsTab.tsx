import { memo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TooltipWrapper } from '@/components/ui/tooltip-wrapper';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Mail, FileText, TrendingUp, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useTrackedEmails, useTrackingStats } from '@/features/tracking/hooks/use-tracking';
import { useScheduledReports } from '@/hooks/use-scheduled-reports';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { CreateReportDialog } from './reports/CreateReportDialog';
import { metricOptions } from './reports/report-metric-options';
import { Plus } from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';

type LoadStatus = 'loading' | 'error' | 'ready';

function getLoadStatus(loading: boolean, failed: boolean): LoadStatus {
  if (loading) return 'loading';
  if (failed) return 'error';
  return 'ready';
}

function StatValue({ status, value, tone }: { status: LoadStatus; value: number; tone: string }) {
  if (status === 'loading') {
    return <Skeleton className="mx-auto h-8 w-16" aria-label="Carregando" />;
  }
  if (status === 'error') {
    return <p className="text-2xl font-bold">—</p>;
  }
  return <p className={`text-2xl font-bold ${tone}`}>{value}</p>;
}

function ReportsTabBase() {
  const {
    reports = [],
    isLoading,
    error,
    refetch,
    createReport,
    toggleEnabled,
    addRecipient,
    removeRecipient,
    deleteReport,
  } = useScheduledReports();
  const [newRecipient, setNewRecipient] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<(typeof reports)[0] | null>(null);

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
    if (!newRecipient || !newRecipient.includes('@')) {
      toast.error('Email inválido');
      return;
    }
    addRecipient.mutate({ id: reportId, email: newRecipient });
    setNewRecipient('');
  };

  const handleRemoveRecipient = (reportId: string, email: string) => {
    removeRecipient.mutate({ id: reportId, email });
    toast('Destinatário removido', {
      action: {
        label: 'Desfazer',
        onClick: () => addRecipient.mutate({ id: reportId, email }),
      },
    });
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
    isLoading: isStatsLoading,
    isError: isStatsError,
    refetch: refetchStats,
  } = useTrackingStats();
  const {
    data: emails,
    isLoading: isEmailsLoading,
    isError: isEmailsError,
  } = useTrackedEmails({ limit: 100 });

  const statsStatus = getLoadStatus(isStatsLoading, isStatsError);
  const overviewCards = [
    {
      key: 'emails',
      label: 'Emails rastreados',
      tone: 'text-primary',
      value: stats?.totalEmails ?? 0,
    },
    {
      key: 'opens',
      label: 'Aberturas registradas',
      tone: 'text-success-strong',
      value: stats?.totalOpens ?? 0,
    },
    {
      key: 'clicks',
      label: 'Cliques registrados',
      tone: 'text-info-strong',
      value: stats?.totalClicks ?? 0,
    },
    { key: 'records', label: 'Registros no período', tone: '', value: stats?.totalEmails ?? 0 },
  ];
  const reportsStatus = getLoadStatus(isLoading, Boolean(error));
  const quickStats = [
    { key: 'total', label: 'Relatórios configurados', tone: 'text-primary', value: reports.length },
    {
      key: 'active',
      label: 'Ativos',
      tone: 'text-success-strong',
      value: reports.filter((r) => r.enabled).length,
    },
    {
      key: 'recipients',
      label: 'Destinatários',
      tone: '',
      value: reports.reduce((acc, r) => acc + (r.recipients?.length || 0), 0),
    },
    {
      key: 'sent',
      label: 'Já enviados',
      tone: '',
      value: reports.filter((r) => r.last_sent_at).length,
    },
  ];
  const canExport = !isEmailsLoading && !isEmailsError && Array.isArray(emails);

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
            {overviewCards.map((card) => (
              <div key={card.key} className="rounded-lg bg-muted/50 p-4">
                <StatValue status={statsStatus} value={card.value} tone={card.tone} />
                {statsStatus === 'error' && (
                  <p className="text-xs text-destructive-strong">Não carregou</p>
                )}
                <p className="text-xs text-muted-foreground">{card.label}</p>
              </div>
            ))}
          </div>
          {statsStatus === 'error' && (
            <div className="mt-4 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => refetchStats()}>
                Tentar de novo
              </Button>
            </div>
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
          {reportsStatus === 'error' ? (
            <EmptyState
              type="analytics"
              size="sm"
              title="Não foi possível carregar os relatórios"
              description="Verifique a conexão e tente de novo."
              action={
                <Button variant="outline" onClick={() => refetch()}>
                  Tentar de novo
                </Button>
              }
            />
          ) : (
            reports.map((report) => (
              <Card
                key={report.id}
                className={`${report.enabled ? 'border-primary/30' : 'opacity-60'}`}
              >
                <CardContent className="p-4">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`rounded-lg p-2 ${report.enabled ? 'bg-primary/10' : 'bg-muted'}`}
                      >
                        {typeLabels[report.report_type]?.icon}
                      </div>
                      <div className="min-w-0">
                        <h4 className="line-clamp-2 font-medium" title={report.name}>
                          {report.name}
                        </h4>
                        <div className="mt-1 flex items-center gap-2">
                          <Badge variant="outline">{typeLabels[report.report_type]?.label}</Badge>
                          <Badge variant="secondary">{formatLabels[report.format]?.label}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TooltipWrapper content="Excluir relatório">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Excluir relatório ${report.name}`}
                          onClick={() => setReportToDelete(report)}
                          disabled={deleteReport.isPending}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                        </Button>
                      </TooltipWrapper>
                      <Switch
                        checked={report.enabled}
                        onCheckedChange={() => handleToggleReport(report.id, report.enabled)}
                        aria-label={`Envio automático de ${report.name}`}
                      />
                    </div>
                  </div>
                  <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Último envio:</span>
                      <p className="font-medium">{formatDate(report.last_sent_at)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Próximo envio:</span>
                      <p className="font-medium">{formatDate(report.next_send_at)}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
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
                          <Badge key={email} variant="outline" className="gap-1 pr-1 text-xs">
                            {email}
                            <button
                              type="button"
                              aria-label={`Remover ${email}`}
                              className="rounded p-0.5 hover:bg-destructive/10"
                              onClick={() => handleRemoveRecipient(report.id, email)}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-2 flex gap-2">
                        <Input
                          aria-label="Adicionar destinatário"
                          type="email"
                          placeholder="Adicionar email..."
                          value={newRecipient}
                          onChange={(e) => setNewRecipient(e.target.value)}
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
                  </div>
                </CardContent>
              </Card>
            ))
          )}
          {reportsStatus === 'ready' && reports.length === 0 && (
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
          )}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card role="article">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Estatísticas Rápidas</CardTitle>
            <Button
              variant="outline"
              size="sm"
              disabled={!canExport}
              title={!canExport ? 'Os dados ainda não foram carregados' : undefined}
              onClick={() => {
                if (!canExport || !Array.isArray(emails)) return;
                const blob = new Blob([JSON.stringify(emails, null, 2)], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `rastreamento-emails-${new Date().toISOString().slice(0, 10)}.json`;
                link.click();
                URL.revokeObjectURL(url);
              }}
            >
              Exportar dados
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {quickStats.map((item) => (
              <div key={item.key} className="text-center">
                <StatValue status={reportsStatus} value={item.value} tone={item.tone} />
                {reportsStatus === 'error' && (
                  <p className="text-xs text-destructive-strong">Não carregou</p>
                )}
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
          {reportsStatus === 'error' && (
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Tentar de novo
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      <ConfirmDialog
        open={!!reportToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteReport.isPending) setReportToDelete(null);
        }}
        title={`Excluir o relatório "${reportToDelete?.name ?? ''}"?`}
        description={`Ele deixa de ser enviado para ${reportToDelete?.recipients.length ?? 0} destinatários. Não dá para desfazer.`}
        confirmLabel="Excluir relatório"
        onConfirm={() => {
          if (!reportToDelete) return;
          const id = reportToDelete.id;
          setReportToDelete(null);
          deleteReport.mutate(id);
        }}
        isLoading={deleteReport.isPending}
      />
    </div>
  );
}

export const ReportsTab = memo(ReportsTabBase);
export default ReportsTab;
