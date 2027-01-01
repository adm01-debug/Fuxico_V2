import { memo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import {
  RefreshCw,
  Shield,
  Mail,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  Globe,
  ShieldAlert,
  ShieldCheck,
  Search,
  Save,
  History,
} from 'lucide-react';
import { useDeliverability, DomainStats } from '@/hooks/use-deliverability';
import { toast } from 'sonner';

const BLACKLIST_COUNT = 8;

interface DeliverabilityActionsProps {
  isSavingSnapshot: boolean;
  canSave: boolean;
  isFetching: boolean;
  onSave: () => void;
  onRefresh: () => void;
}

function DeliverabilityActions({
  isSavingSnapshot,
  canSave,
  isFetching,
  onSave,
  onRefresh,
}: DeliverabilityActionsProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={onSave}
        variant="outline"
        size="sm"
        disabled={isSavingSnapshot || !canSave}
        title="Grava as métricas atuais de cada domínio no histórico"
      >
        <Save className="mr-2 h-4 w-4" />
        {isSavingSnapshot ? 'Salvando...' : 'Salvar snapshot'}
      </Button>
      <Button onClick={onRefresh} variant="outline" size="sm" disabled={isFetching}>
        <RefreshCw className={`mr-2 h-4 w-4${isFetching ? 'animate-spin' : ''}`} />
        {isFetching ? 'Atualizando…' : 'Atualizar'}
      </Button>
    </div>
  );
}
interface DeliverabilityTabProps {
  onCreateTracking?: () => void;
}

function DeliverabilityTabBase({ onCreateTracking }: DeliverabilityTabProps) {
  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
    checkDNS,
    isCheckingDNS,
    dnsResult,
    checkBlacklist,
    isCheckingBlacklist,
    blacklistResult,
    getReputationLevel,
    getDeliveryHealthStatus,
    snapshots,
    isLoadingSnapshots,
    snapshotsError,
    refetchSnapshots,
    saveSnapshot,
    isSavingSnapshot,
  } = useDeliverability();
  const [domainToCheck, setDomainToCheck] = useState('');
  const [blacklistDomain, setBlacklistDomain] = useState('');

  const handleCheckDNS = () => {
    if (!domainToCheck.trim()) {
      toast.error('Digite um domínio para verificar');
      return;
    }
    checkDNS(domainToCheck.trim());
  };

  const handleCheckBlacklist = () => {
    if (!blacklistDomain.trim()) {
      toast.error('Digite um domínio para verificar');
      return;
    }
    checkBlacklist(blacklistDomain.trim());
  };

  if (isLoading) {
    return (
      <div role="region" aria-label="DeliverabilityTab" className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const totals = data?.totals;
  const domains = data?.domains || [];
  const hasDomains = domains.length > 0;
  const reputationInfo =
    totals?.reputationScore !== null && totals?.reputationScore !== undefined
      ? getReputationLevel(totals.reputationScore)
      : { level: 'N/A', color: 'text-muted-foreground' };
  const healthStatus = totals
    ? getDeliveryHealthStatus(totals.deliveryRate)
    : { status: 'N/A', color: 'bg-muted' };

  const getRiskBadge = (riskLevel: string) => {
    switch (riskLevel) {
      case 'critical':
        return <Badge variant="destructive">Crítico</Badge>;
      case 'high':
        return <Badge variant="destructive">Alto</Badge>;
      case 'medium':
        return <Badge variant="warning">Médio</Badge>;
      default:
        return <Badge variant="success">Baixo</Badge>;
    }
  };

  if (error) {
    return (
      <ErrorState
        title="Não foi possível carregar a entregabilidade"
        description="Verifique sua conexão e tente de novo."
        onRetry={() => void refetch()}
      />
    );
  }

  const domainTools = (
    <>
      {/* Detecção em listas de bloqueio */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5" />
            Verificação de listas de bloqueio (DNSBL)
          </CardTitle>
          <CardDescription>
            Verifique se seu domínio está em listas de bloqueio de e-mail (Spamhaus, Barracuda, SpamCop,
            etc.)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="blacklist-domain" className="text-sm font-medium">
              Domínio
            </Label>
            <div className="flex gap-2">
            <Input
              id="blacklist-domain"
              placeholder="Digite o domínio (ex: empresa.com)"
              value={blacklistDomain}
              onChange={(e) => setBlacklistDomain(e.target.value)}
              className="max-w-md"
              onKeyDown={(e) => e.key === 'Enter' && handleCheckBlacklist()}
            />
            <Button onClick={handleCheckBlacklist} disabled={isCheckingBlacklist}>
              {isCheckingBlacklist ? (
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Search className="mr-2 h-4 w-4" />
              )}
              Verificar listas
            </Button>
            </div>
          </div>

          {isCheckingBlacklist && (
            <div className="flex items-center justify-center gap-3 rounded-lg border p-6">
              <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
              <span className="text-muted-foreground">
                Verificando {BLACKLIST_COUNT} listas...
              </span>
            </div>
          )}

          {blacklistResult && !isCheckingBlacklist && (
            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {blacklistResult.listed ? (
                    <ShieldAlert className="h-6 w-6 text-destructive-strong" />
                  ) : (
                    <ShieldCheck className="h-6 w-6 text-success-strong" />
                  )}
                  <div>
                    <h4 className="text-lg font-semibold">{blacklistResult.domain}</h4>
                    <p className="text-sm text-muted-foreground">
                      Verificado em {new Date(blacklistResult.checkedAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getRiskBadge(blacklistResult.riskLevel)}
                  <span className="text-sm text-muted-foreground">
                    {blacklistResult.totalListed}/{blacklistResult.totalChecked} listas
                  </span>
                </div>
              </div>

              {/* Resultados das listas de bloqueio */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {blacklistResult.results.map((result) => (
                  <div
                    key={result.host}
                    className={`flex items-center gap-2 rounded-lg border p-3 ${
                      result.listed
                        ? 'border-destructive/30 bg-destructive/10'
                        : 'border-success bg-success text-success-foreground'
                    }`}
                  >
                    {result.listed ? (
                      <XCircle className="h-4 w-4 shrink-0 text-destructive-strong" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success-strong" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{result.blacklist}</p>
                      <p className="truncate text-xs text-muted-foreground">{result.host}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommendations */}
              {blacklistResult.recommendations.length > 0 && (
                <div className="mt-3 space-y-1 rounded-lg bg-muted/50 p-3">
                  <p className="text-sm font-medium">Recomendações:</p>
                  {blacklistResult.recommendations.map((rec, i) => (
                    <p key={i} className="text-sm text-muted-foreground">
                      {rec}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Verificação de DNS */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Verificar Configuração DNS
          </CardTitle>
          <CardDescription>
            Verifique se SPF, DKIM e DMARC estão configurados corretamente
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="dns-domain" className="text-sm font-medium">
              Domínio
            </Label>
            <div className="flex gap-2">
            <Input
              id="dns-domain"
              placeholder="Digite o domínio (ex: empresa.com)"
              value={domainToCheck}
              onChange={(e) => setDomainToCheck(e.target.value)}
              className="max-w-md"
              onKeyDown={(e) => e.key === 'Enter' && handleCheckDNS()}
            />
            <Button onClick={handleCheckDNS} disabled={isCheckingDNS}>
              {isCheckingDNS ? (
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Shield className="mr-2 h-4 w-4" />
              )}
              Verificar DNS
            </Button>
            </div>
          </div>

          {dnsResult && (
            <div className="space-y-3 rounded-lg border p-4">
              <h4 className="font-medium">Resultados para {dnsResult.domain}</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  {dnsResult.dns.spf ? (
                    <CheckCircle2 className="h-5 w-5 text-success-strong" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive-strong" />
                  )}
                  <span>SPF</span>
                </div>
                <div className="flex items-center gap-2">
                  {dnsResult.dns.dkim ? (
                    <CheckCircle2 className="h-5 w-5 text-success-strong" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive-strong" />
                  )}
                  <span>DKIM</span>
                </div>
                <div className="flex items-center gap-2">
                  {dnsResult.dns.dmarc ? (
                    <CheckCircle2 className="h-5 w-5 text-success-strong" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive-strong" />
                  )}
                  <span>DMARC</span>
                </div>
              </div>
              {dnsResult.recommendations.length > 0 && (
                <div className="mt-3 space-y-1">
                  <p className="text-sm font-medium">Recomendações:</p>
                  {dnsResult.recommendations.map((rec, i) => (
                    <p key={i} className="text-sm text-muted-foreground">
                      • {rec}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Acompanhe a reputação dos seus domínios e taxa de entrega
          </p>
        </div>
        <DeliverabilityActions
          isSavingSnapshot={isSavingSnapshot}
          canSave={domains.length > 0}
          isFetching={isFetching}
          onSave={() => saveSnapshot(domains)}
          onRefresh={() => refetch()}
        />
      </div>

      {!hasDomains ? (
        <EmptyState
          type="analytics"
          title="Ainda não há envios para medir"
          description="Os números aparecem depois do primeiro e-mail rastreado."
          action={
            onCreateTracking
              ? { label: 'Criar e-mail rastreado', onClick: onCreateTracking }
              : undefined
          }
        />
      ) : (
        <>
          {/* Métricas Gerais */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card role="article">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Pontuação de reputação
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className={`text-3xl font-bold ${reputationInfo.color}`}>
                    {totals?.reputationScore ?? 0}
                  </span>
                  <span className="text-muted-foreground">/100</span>
                </div>
                <p className={`text-sm ${reputationInfo.color}`}>{reputationInfo.level}</p>
                <Progress
                  value={totals?.reputationScore ?? 0}
                  aria-label="Reputação de entregabilidade"
                  className="mt-2 h-2"
                />
              </CardContent>
            </Card>

            <Card role="article">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Taxa de Entrega
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold tabular-nums">
                    {totals?.deliveryRate.toFixed(1) || 0}%
                  </span>
                  <Badge className={healthStatus.color}>{healthStatus.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {totals?.totalDelivered.toLocaleString() || 0} de{' '}
                  {totals?.totalSent.toLocaleString() || 0} entregues
                </p>
              </CardContent>
            </Card>

            <Card role="article">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Taxa de devolução
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`text-2xl font-bold tabular-nums ${(totals?.bounceRate || 0) > 5 ? 'text-destructive-strong' : 'text-success-strong'}`}
                  >
                    {totals?.bounceRate.toFixed(1) || 0}%
                  </span>
                  {(totals?.bounceRate || 0) > 5 ? (
                    <TrendingUp className="h-4 w-4 text-destructive-strong" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-success-strong" />
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {totals?.totalBounced.toLocaleString() || 0} devoluções
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Taxa de Abertura
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold tabular-nums">
                    {totals?.openRate.toFixed(1) || 0}%
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {totals?.totalOpened.toLocaleString() || 0} aberturas
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {domainTools}

      {/* Tabela de Domínios */}
      {hasDomains && (
        <Card>
          <CardHeader>
            <CardTitle>Reputação por Domínio</CardTitle>
            <CardDescription>Métricas detalhadas de cada domínio de envio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="px-2 py-3 text-left font-medium">Domínio</th>
                    <th className="px-2 py-3 text-right font-medium">Enviados</th>
                    <th className="px-2 py-3 text-right font-medium">Entregues</th>
                    <th className="px-2 py-3 text-right font-medium">Devoluções</th>
                    <th className="px-2 py-3 text-right font-medium">Taxa de entrega</th>
                    <th className="px-2 py-3 text-right font-medium">Taxa de devolução</th>
                    <th className="px-2 py-3 text-right font-medium">Reputação</th>
                  </tr>
                </thead>
                <tbody>
                  {domains.map((domain: DomainStats) => {
                    const repInfo = getReputationLevel(domain.reputation_score);
                    return (
                      <tr key={domain.domain} className="border-b hover:bg-muted/50">
                        <td className="px-2 py-3 font-medium">{domain.domain}</td>
                        <td className="px-2 py-3 text-right">
                          {Number(domain.total_sent).toLocaleString()}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {Number(domain.total_delivered).toLocaleString()}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {Number(domain.total_bounced).toLocaleString()}
                        </td>
                        <td className="px-2 py-3 text-right">
                          <span
                            className={
                              domain.delivery_rate >= 90
                                ? 'text-success-strong'
                                : 'text-warning-strong'
                            }
                          >
                            {Number(domain.delivery_rate).toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-2 py-3 text-right">
                          <span
                            className={
                              domain.bounce_rate <= 2
                                ? 'text-success-strong'
                                : 'text-destructive-strong'
                            }
                          >
                            {Number(domain.bounce_rate).toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-2 py-3 text-right">
                          <Badge variant="outline" className={repInfo.color}>
                            {domain.reputation_score}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Histórico gravado em deliverability_logs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Histórico de snapshots
          </CardTitle>
          <CardDescription>
            Fotos cumulativas das métricas, gravadas ao clicar em “Salvar snapshot”. O cálculo
            agrega todo o histórico de e-mails rastreados.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingSnapshots ? (
            <Skeleton className="h-24 w-full" />
          ) : snapshotsError ? (
            <ErrorState
              title="Não foi possível carregar o histórico de snapshots"
              description="Verifique sua conexão e tente de novo."
              onRetry={() => void refetchSnapshots()}
            />
          ) : snapshots.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum snapshot gravado ainda. Clique em “Salvar snapshot” para começar a acompanhar a
              evolução da reputação.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-2 py-2 font-medium">Domínio</th>
                    <th className="px-2 py-2 font-medium">Capturado em</th>
                    <th className="px-2 py-2 text-right font-medium">Enviados</th>
                    <th className="px-2 py-2 text-right font-medium">Entregues</th>
                    <th className="px-2 py-2 text-right font-medium">Devoluções</th>
                    <th className="px-2 py-2 text-right font-medium">Taxa</th>
                    <th className="px-2 py-2 text-right font-medium">Reputação</th>
                  </tr>
                </thead>
                <tbody>
                  {snapshots.map((snap) => {
                    const rep =
                      snap.reputation_score !== null && snap.reputation_score !== undefined
                        ? getReputationLevel(snap.reputation_score)
                        : { level: 'N/A', color: 'text-muted-foreground' };
                    return (
                      <tr key={snap.id} className="border-b hover:bg-muted/50">
                        <td className="px-2 py-3 font-medium">{snap.domain}</td>
                        <td className="px-2 py-3 text-muted-foreground">
                          {new Date(snap.created_at).toLocaleString('pt-BR')}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {Number(snap.emails_sent).toLocaleString()}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {Number(snap.emails_delivered).toLocaleString()}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {Number(snap.emails_bounced).toLocaleString()}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {Number(snap.delivery_rate).toFixed(1)}%
                        </td>
                        <td className="px-2 py-3 text-right">
                          <Badge variant="outline" className={rep.color}>
                            {snap.reputation_score ?? '—'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export const DeliverabilityTab = memo(DeliverabilityTabBase);
export default DeliverabilityTab;
