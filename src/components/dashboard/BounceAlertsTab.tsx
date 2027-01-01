import { useState, memo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/ui/error-state';
import {
  AlertTriangle,
  Bell,
  Check,
  RefreshCw,
  Settings,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useBounceAlerts } from '@/hooks/use-bounce-alerts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { pct } from '@/lib/br-formats';

function BounceAlertsTabBase() {
  const {
    alerts,
    thresholds,
    isLoading,
    isError,
    refetch,
    unreadCount,
    updateThresholds,
    markAsRead,
    resolveAlert,
    checkAlerts,
    isCheckingAlerts,
    isUpdatingThresholds,
    isReadingAlertId,
    isResolvingAlertId,
  } = useBounceAlerts();

  const [showSettings, setShowSettings] = useState(false);
  const [warningThreshold, setWarningThreshold] = useState(thresholds?.bounce_rate_warning ?? 5);
  const [criticalThreshold, setCriticalThreshold] = useState(
    thresholds?.bounce_rate_critical ?? 10
  );

  const handleSaveThresholds = () => {
    updateThresholds({
      bounce_rate_warning: warningThreshold,
      bounce_rate_critical: criticalThreshold,
    });
  };

  const activeAlerts = alerts.filter((a) => !a.is_resolved);
  const resolvedAlerts = alerts.filter((a) => a.is_resolved);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div role="region" aria-label="BounceAlertsTab" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            Monitore taxas de bounce altas automaticamente
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowSettings(!showSettings)}>
            <Settings className="mr-2 h-4 w-4" />
            Configurar Limites
          </Button>
          <Button size="sm" onClick={() => checkAlerts()} disabled={isCheckingAlerts}>
            {isCheckingAlerts ? (
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Bell className="mr-2 h-4 w-4" />
            )}
            {isCheckingAlerts ? 'Verificando…' : 'Verificar agora'}
          </Button>
        </div>
      </div>

      {isError ? (
        <ErrorState
          title="Não foi possível carregar os alertas"
          description="Não sabemos se há devoluções acima do limite agora."
          onRetry={() => refetch()}
        />
      ) : (
        <>
          {/* Settings Panel */}
          {showSettings && (
            <Card role="article">
              <CardHeader>
                <CardTitle>Configuração de Limites</CardTitle>
                <CardDescription>
                  Defina os limites de taxa de bounce para gerar alertas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  role="region"
                  aria-label="BounceAlertsTab"
                  className="grid gap-4 sm:grid-cols-2"
                >
                  <div className="space-y-2">
                    <Label htmlFor="warning">Limite de Aviso (%)</Label>
                    <Input
                      id="warning"
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={warningThreshold}
                      onChange={(e) => setWarningThreshold(parseFloat(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Alerta amarelo quando bounce rate ≥ {warningThreshold}%
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="critical">Limite Crítico (%)</Label>
                    <Input
                      id="critical"
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={criticalThreshold}
                      onChange={(e) => setCriticalThreshold(parseFloat(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Alerta vermelho quando bounce rate ≥ {criticalThreshold}%
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handleSaveThresholds}
                  className="mt-4"
                  disabled={isUpdatingThresholds}
                >
                  {isUpdatingThresholds ? 'Salvando…' : 'Salvar Configurações'}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card role="article">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-full bg-destructive/10 p-3">
                    <AlertTriangle className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{activeAlerts.length}</p>
                    <p className="text-sm text-muted-foreground">Alertas Ativos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card role="article">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-full bg-warning/10 p-3">
                    <Bell className="h-6 w-6 text-warning-strong" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{unreadCount}</p>
                    <p className="text-sm text-muted-foreground">Não Lidos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-full bg-success/10 p-3">
                    <CheckCircle2 className="h-6 w-6 text-success-strong" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{resolvedAlerts.length}</p>
                    <p className="text-sm text-muted-foreground">Resolvidos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Active Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Alertas Ativos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeAlerts.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-success-strong" />
                  <p>Nenhum alerta ativo</p>
                  <p className="text-sm">Todas as taxas de bounce estão dentro dos limites</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                        !alert.is_read ? 'bg-muted/50' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div
                          className={`rounded-full p-2 ${
                            alert.alert_type === 'critical_bounce_rate'
                              ? 'bg-destructive/10'
                              : 'bg-warning/10'
                          }`}
                        >
                          <AlertTriangle
                            className={`h-5 w-5 ${
                              alert.alert_type === 'critical_bounce_rate'
                                ? 'text-destructive'
                                : 'text-warning-strong'
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate font-medium" title={alert.domain}>
                              {alert.domain}
                            </span>
                            <Badge
                              variant={
                                alert.alert_type === 'critical_bounce_rate'
                                  ? 'destructive'
                                  : 'secondary'
                              }
                              className="shrink-0"
                            >
                              {alert.alert_type === 'critical_bounce_rate' ? 'Crítico' : 'Aviso'}
                            </Badge>
                            {!alert.is_read && (
                              <Badge variant="outline" className="shrink-0 text-xs">
                                Novo
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Taxa de bounce:{' '}
                            <span className="font-medium text-destructive">
                              {pct(alert.bounce_rate)}
                            </span>{' '}
                            (limite: {alert.threshold}%)
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(alert.created_at), "dd/MM/yyyy 'às' HH:mm", {
                              locale: ptBR,
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2 self-end sm:self-auto">
                        {!alert.is_read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => markAsRead(alert.id)}
                            disabled={isReadingAlertId === alert.id}
                          >
                            {isReadingAlertId === alert.id ? 'Salvando…' : 'Marcar como lido'}
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => resolveAlert(alert.id)}
                          disabled={isResolvingAlertId === alert.id}
                        >
                          <Check className="mr-2 h-4 w-4" />
                          {isResolvingAlertId === alert.id ? 'Salvando…' : 'Resolver'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          {/* Resolved Alerts */}
          {resolvedAlerts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success-strong" />
                  Alertas Resolvidos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {resolvedAlerts.slice(0, 5).map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-center justify-between rounded-lg border p-3 opacity-60"
                    >
                      <div>
                        <span className="font-medium">{alert.domain}</span>
                        <span className="ml-2 text-sm text-muted-foreground">
                          {pct(alert.bounce_rate)}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Resolvido em{' '}
                        {format(new Date(alert.resolved_at ?? Date.now()), 'dd/MM/yyyy', {
                          locale: ptBR,
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

export const BounceAlertsTab = memo(BounceAlertsTabBase);
export default BounceAlertsTab;
