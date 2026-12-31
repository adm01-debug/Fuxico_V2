import { memo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { toast } from 'sonner';
import { useTrackingStats } from '@/features/tracking/hooks/use-tracking';
import { useScheduledReports } from '@/hooks/use-scheduled-reports';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { CreateReportDialog } from './reports/CreateReportDialog';
import { metricOptions } from './reports/report-metric-options';
import {
  Calendar,
  ChevronDown,
  Clock,
  FileText,
  Mail,
  Play,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

function ReportsTabBase() {
  const {
    reports = [],
    isLoading,
    createReport,
    toggleEnabled,
    addRecipient,
    removeRecipient,
    deleteReport,
    triggerReport,
  } = useScheduledReports();
  const [newRecipientById, setNewRecipientById] = useState<Record<string, string>>({});
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const getRecipientDraft = (reportId: string) => newRecipientById[reportId] ?? '';

  const handleGenerateNow = async (reportId: string) => {
    setGeneratingId(reportId);
    try {
      await triggerReport.mutateAsync({ id: reportId });
    } finally {
      setGeneratingId(null);
    }
  };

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

  const handleAddRecipient = async (reportId: string) => {
    const email = getRecipientDraft(reportId).trim();
    if (!email || !email.includes('@')) {
      toast.error('Email inválido');
      return;
    }
    try {
      await addRecipient.mutateAsync({ id: reportId, email });
      setNewRecipientById((prev) => ({ ...prev, [reportId]: '' }));
    } catch {
      // o hook já exibe o erro
    }
  };

  const handleRemoveRecipient = (reportId: string, email: string) => {
    removeRecipient.mutate({ id: reportId, email });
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

  const { data: stats } = useTrackingStats();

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
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-2xl font-bold text-primary">{stats?.totalEmails || 0}</p>
              <p className="text-xs text-muted-foreground">Emails rastreados</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-2xl font-bold text-success-strong">{stats?.totalOpens || 0}</p>
              <p className="text-xs text-muted-foreground">Aberturas registradas</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-2xl font-bold text-info-strong">{stats?.totalClicks || 0}</p>
              <p className="text-xs text-muted-foreground">Cliques registrados</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-2xl font-bold">{stats?.totalEmails || 0}</p>
              <p className="text-xs text-muted-foreground">Registros no período</p>
            </div>
          </div>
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
          {!reports || reports.length === 0 ? (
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
              {reports.map((report) => {
                const recipients = report.recipients ?? [];
                return (
                  <li key={report.id} className="flex flex-col gap-2 p-4">
                    <Collapsible>
                      <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div
                            className={cn(
                              'flex shrink-0 items-center justify-center rounded-lg p-2',
                              report.enabled ? 'bg-primary/10' : 'bg-muted'
                            )}
                          >
                            {typeLabels[report.report_type]?.icon}
                          </div>
                          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                            <h4
                              className="max-w-[180px] truncate font-medium lg:max-w-[220px]"
                              title={report.name}
                            >
                              {report.name}
                            </h4>
                            <Badge variant="outline">{typeLabels[report.report_type]?.label}</Badge>
                            <Badge variant="secondary">{formatLabels[report.format]?.label}</Badge>
                            {!report.enabled && <Badge variant="outline">Pausado</Badge>}
                          </div>
                        </div>
                        <div className="w-40 shrink-0 text-sm">
                          <p className="text-xs text-muted-foreground">Próximo envio</p>
                          <p className="font-medium">{formatDate(report.next_send_at)}</p>
                        </div>
                        <div className="w-40 shrink-0 text-sm">
                          <p className="text-xs text-muted-foreground">Último envio</p>
                          <p className="font-medium">{formatDate(report.last_sent_at)}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 md:shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleGenerateNow(report.id)}
                            disabled={generatingId === report.id}
                            loading={generatingId === report.id}
                            loadingText="Gerando…"
                          >
                            <Play className="h-4 w-4" />
                            Gerar agora
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Excluir relatório ${report.name}`}
                            onClick={() => deleteReport.mutate(report.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                          <Switch
                            aria-label={`Ativar relatório ${report.name}`}
                            checked={report.enabled}
                            onCheckedChange={() => handleToggleReport(report.id, report.enabled)}
                          />
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm">
                              Ver destinatários ({recipients.length})
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                          </CollapsibleTrigger>
                        </div>
                      </div>
                      <CollapsibleContent className="mt-3 space-y-3 border-t pt-3">
                        <div>
                          <Label className="text-xs text-muted-foreground">
                            Métricas incluídas:
                          </Label>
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
                            {recipients.map((email) => (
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
                              value={getRecipientDraft(report.id)}
                              onChange={(e) =>
                                setNewRecipientById((prev) => ({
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
                );
              })}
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
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{reports?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Relatórios configurados</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-success-strong">
                {reports?.filter((r) => r.enabled).length || 0}
              </p>
              <p className="text-xs text-muted-foreground">Ativos</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">
                {reports?.reduce((acc, r) => acc + (r.recipients?.length || 0), 0) || 0}
              </p>
              <p className="text-xs text-muted-foreground">Destinatários</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">
                {reports?.filter((r) => r.last_sent_at).length || 0}
              </p>
              <p className="text-xs text-muted-foreground">Já enviados</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export const ReportsTab = memo(ReportsTabBase);
export default ReportsTab;
