import { memo, useId, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
import { formatNumber, formatPercent } from '@/lib/br-formats';

function DeliverabilityTabBase() {
  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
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
  const blacklistDomainFieldId = useId();
  const domainToCheckFieldId = useId();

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
  const reputationInfo = totals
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            Acompanhe a reputação dos seus domínios e taxa de entrega
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => saveSnapshot(domains)}
            variant="outline"
            size="sm"
            disabled={isSavingSnapshot || domains.length === 0}
            title="Grava as métricas atuais de cada domínio no histórico"
          >
            <Save className="h-4 w-4" />
            {isSavingSnapshot ? 'Salvando...' : 'Salvar snapshot'}
          </Button>
          <Button
            onClick={() => refetch()}
            variant="outline"
            size="sm"
            disabled={isFetching}
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            {isFetching ? 'Atualizando...' : 'Atualizar'}
          </Button>
        </div>
      </div>
      {/* Métricas Gerais */}
      {error && !data ? (
        <Card>
          <CardContent>
            <ErrorState
              title="Não foi possível carregar a entregabilidade"
              description="As métricas de reputação e entrega vêm dos domínios de envio. Verifique sua conexão e tente de novo."
              onRetry={() => void refetch()}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card role="article">
            <CardContent className="px-4 py-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Shield className="h-3.5 w-3.5" />
                Score de Reputação
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-2xl font-semibold tabular-nums ${reputationInfo.color}`}>
                  {totals?.reputationScore || 0}
                </span>
                <span className="text-sm text-muted-foreground">/100</span>
                <span className={`ml-auto text-xs ${reputationInfo.color}`}>
                  {reputationInfo.level}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card role="article">
            <CardContent className="px-4 py-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                Taxa de Entrega
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tabular-nums">
                  {formatPercent(totals?.deliveryRate || 0)}
                </span>
                <Badge className={`ml-auto ${healthStatus.color}`}>{healthStatus.status}</Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatNumber(totals?.totalDelivered || 0) || 0} de{' '}
                {formatNumber(totals?.totalSent || 0) || 0} entregues
              </p>
            </CardContent>
          </Card>

          <Card role="article">
            <CardContent className="px-4 py-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <AlertTriangle className="h-3.5 w-3.5" />
                Taxa de Bounce
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span
                  className={`text-2xl font-semibold tabular-nums ${(totals?.bounceRate || 0) > 5 ? 'text-destructive-strong' : 'text-success-strong'}`}
                >
                  {formatPercent(totals?.bounceRate || 0)}
                </span>
                {(totals?.bounceRate || 0) > 5 ? (
                  <TrendingUp className="h-4 w-4 text-destructive-strong" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-success-strong" />
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatNumber(totals?.totalBounced || 0) || 0} bounces
              </p>
            </CardContent>
          </Card>

          <Card role="article">
            <CardContent className="px-4 py-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Activity className="h-3.5 w-3.5" />
                Taxa de Abertura
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tabular-nums">
                  {formatPercent(totals?.openRate || 0)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatNumber(totals?.totalOpened || 0) || 0} aberturas
              </p>
            </CardContent>
          </Card>
        </div>
      )}
      {/* Verificações de DNS e Blacklist */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" />
              Verificação de Blacklist (DNSBL)
            </CardTitle>
            <CardDescription>
              Verifique se seu domínio está em listas negras de email (Spamhaus, Barracuda, SpamCop,
              etc.)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                id={blacklistDomainFieldId}
                aria-label="Domínio para verificar em blacklist"
                placeholder="Digite o domínio (ex: empresa.com)"
                value={blacklistDomain}
                onChange={(e) => setBlacklistDomain(e.target.value)}
                className="flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleCheckBlacklist()}
              />
              <Button
                variant="outline"
                onClick={handleCheckBlacklist}
                disabled={isCheckingBlacklist}
              >
                {isCheckingBlacklist ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                {isCheckingBlacklist ? 'Verificando...' : 'Verificar Blacklists'}
              </Button>
            </div>

            {isCheckingBlacklist && (
              <div className="flex items-center justify-center gap-3 rounded-lg border p-6">
                <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="text-muted-foreground">
                  Verificando {BLACKLIST_COUNT} blacklists...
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

                {/* Blacklist Results Grid */}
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
            <div className="flex gap-2">
              <Input
                id={domainToCheckFieldId}
                aria-label="Domínio para verificar SPF, DKIM e DMARC"
                placeholder="Digite o domínio (ex: empresa.com)"
                value={domainToCheck}
                onChange={(e) => setDomainToCheck(e.target.value)}
                className="flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleCheckDNS()}
              />
              <Button variant="outline" onClick={handleCheckDNS} disabled={isCheckingDNS}>
                {isCheckingDNS ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Shield className="h-4 w-4" />
                )}
                {isCheckingDNS ? 'Verificando...' : 'Verificar DNS'}
              </Button>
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
      </div>
      {/* Tabela de Domínios */}
      <Card>
        <CardHeader>
          <CardTitle>Reputação por Domínio</CardTitle>
          <CardDescription>Métricas detalhadas de cada domínio de envio</CardDescription>
        </CardHeader>
        <CardContent>
          {error && !data ? (
            <EmptyState
              type="analytics"
              size="sm"
              title="Não foi possível carregar os domínios"
              description="Verifique sua conexão e tente de novo."
              action={<Button variant="outline" onClick={() => void refetch()}>Tentar de novo</Button>}
            />
          ) : domains.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <Mail className="mx-auto mb-4 h-12 w-12 opacity-50" />
              <p>Nenhum domínio de envio encontrado</p>
              <p className="text-sm">Envie emails rastreados para ver as métricas</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="px-2 py-3 text-left font-medium">Domínio</th>
                    <th className="px-2 py-3 text-right font-medium">Enviados</th>
                    <th className="px-2 py-3 text-right font-medium">Entregues</th>
                    <th className="px-2 py-3 text-right font-medium">Bounces</th>
                    <th className="px-2 py-3 text-right font-medium">Taxa Entrega</th>
                    <th className="px-2 py-3 text-right font-medium">Taxa Bounce</th>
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
                          {formatNumber(Number(domain.total_sent))}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {formatNumber(Number(domain.total_delivered))}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {formatNumber(Number(domain.total_bounced))}
                        </td>
                        <td className="px-2 py-3 text-right">
                          <span
                            className={
                              domain.delivery_rate >= 90
                                ? 'text-success-strong'
                                : 'text-warning-strong'
                            }
                          >
                            {formatPercent(Number(domain.delivery_rate))}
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
                            {formatPercent(Number(domain.bounce_rate))}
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
          )}
        </CardContent>
      </Card>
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
              title="Não foi possível carregar o histórico"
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
                    <th className="px-2 py-2 text-right font-medium">Bounces</th>
                    <th className="px-2 py-2 text-right font-medium">Taxa</th>
                    <th className="px-2 py-2 text-right font-medium">Reputação</th>
                  </tr>
                </thead>
                <tbody>
                  {snapshots.map((snap) => {
                    const rep = getReputationLevel(snap.reputation_score ?? 0);
                    return (
                      <tr key={snap.id} className="border-b hover:bg-muted/50">
                        <td className="px-2 py-3 font-medium">{snap.domain}</td>
                        <td className="px-2 py-3 text-muted-foreground">
                          {new Date(snap.created_at).toLocaleString('pt-BR')}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {formatNumber(Number(snap.emails_sent))}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {formatNumber(Number(snap.emails_delivered))}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {formatNumber(Number(snap.emails_bounced))}
                        </td>
                        <td className="px-2 py-3 text-right">
                          {formatPercent(Number(snap.delivery_rate))}
                        </td>
                        <td className="px-2 py-3 text-right">
                          <Badge variant="outline" className={rep.color}>
                            {snap.reputation_score ?? 0}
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

const BLACKLIST_COUNT = 8;

export const DeliverabilityTab = memo(DeliverabilityTabBase);
export default DeliverabilityTab;
