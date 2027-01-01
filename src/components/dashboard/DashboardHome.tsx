// =============================================================================
// FUXICO - Dashboard Home Consolidado
// =============================================================================

import { useCallback, useEffect, useState, useMemo } from 'react';
import { log } from '@/lib/logger';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { StreakIndicator, LevelProgress } from '@/components/ui/gamification';
import { Confetti } from '@/components/ui/confetti';
import {
  Mail,
  MousePointerClick,
  Eye,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { QuickActions } from './QuickActions';
import { useDashboardWidgets } from '@/hooks/use-dashboard-widgets';
import {
  useTrackingStats,
  useTrackedEmails,
  useRefreshStats,
} from '@/features/tracking/hooks/use-tracking';
import { useTrackingTrends } from '@/hooks/use-tracking-trends';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { supabase } from '@/integrations/supabase/client';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import type { RealtimeEvent, BounceAlert } from './home/types';
import { MetricCard } from './home/MetricCard';
import { RealtimeEvents } from './home/RealtimeEvents';
import { BounceAlerts } from './home/BounceAlerts';
import { WeeklyTrendChart } from './home/WeeklyTrendChart';
import { matchFirst } from '@/lib/variant';

// =============================================================================
// COMPONENTE PRINCIPAL
// =============================================================================

interface DashboardHomeProps {
  onNavigate?: (tabId: string) => void;
  onCreateTracking?: () => void;
  onOpenShortcuts?: () => void;
}

export default function DashboardHome({
  onNavigate,
  onCreateTracking,
  onOpenShortcuts,
}: DashboardHomeProps) {
  const [realtimeEvents, setRealtimeEvents] = useState<RealtimeEvent[]>([]);
  const [bounceAlerts, setBounceAlerts] = useState<BounceAlert[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [eventsError, setEventsError] = useState(false);
  const [bouncesError, setBouncesError] = useState(false);

  const {
    data: stats,
    isLoading: isLoadingStats,
    isError: isStatsError,
    isFetching: isStatsFetching,
    refetch: refetchStats,
  } = useTrackingStats();
  const {
    isLoading: isLoadingEmails,
    isFetching: isEmailsFetching,
    refetch: refetchEmails,
  } = useTrackedEmails({
    limit: 50,
  });
  const {
    data: trends,
    isLoading: isLoadingTrends,
    isError: isTrendsError,
    isFetching: isTrendsFetching,
    refetch: refetchTrends,
  } = useTrackingTrends(7);
  const { refresh } = useRefreshStats();
  useDashboardWidgets();

  const metrics = useMemo(() => {
    if (!stats) {
      return {
        totalEmails: 0,
        totalOpens: 0,
        totalClicks: 0,
        bounceRate: 0,
        openRate: 0,
        clickRate: 0,
      };
    }
    return {
      totalEmails: stats.totalEmails || 0,
      totalOpens: stats.totalOpens || 0,
      totalClicks: stats.totalClicks || 0,
      bounceRate: stats.bounceRate || 0,
      openRate: stats.openRate || 0,
      clickRate: stats.clickRate || 0,
    };
  }, [stats]);

  const chartData = useMemo(() => {
    if (!trends || trends.length === 0) return [];
    return trends.map((day) => ({
      date: format(new Date(day.date), 'dd/MM', { locale: ptBR }),
      opens: day.opens,
      clicks: day.clicks,
      emails: 0,
    }));
  }, [trends]);

  const trendsSummary = useMemo(() => {
    if (!trends || trends.length === 0) return null;
    return {
      totalOpens: trends.reduce((sum, d) => sum + d.opens, 0),
      totalClicks: trends.reduce((sum, d) => sum + d.clicks, 0),
    };
  }, [trends]);

  // Load recent data
  const loadRecentData = useCallback(async () => {
    setEventsError(false);
    setBouncesError(false);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: events, error: eventsQueryError } = await supabase
        .from('tracking_events')
        .select(
          `id, event_type, created_at, tracking_id, tracked_emails!inner(recipient_email, subject, user_id)`
        )
        .eq('tracked_emails.user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      setEventsError(!!eventsQueryError);

      if (events) {
        const formattedEvents: RealtimeEvent[] = (
          events as Array<{
            id: string;
            event_type: string;
            created_at: string;
            tracking_id: string;
            tracked_emails: {
              recipient_email: string;
              subject: string | null;
              user_id: string | null;
            };
          }>
        ).map((e) => ({
          id: e.id,
          type: e.event_type as RealtimeEvent['type'],
          email: e.tracked_emails?.recipient_email || 'N/A',
          subject: e.tracked_emails?.subject ?? undefined,
          timestamp: e.created_at,
        }));
        setRealtimeEvents(formattedEvents);
      }

      const { data: bounces, error: bouncesQueryError } = await supabase
        .from('tracked_emails')
        .select('id, recipient_email, subject, bounce_type, bounce_reason, bounce_detected_at')
        .eq('user_id', user.id)
        .eq('delivery_status', 'bounced')
        .not('bounce_detected_at', 'is', null)
        .order('bounce_detected_at', { ascending: false })
        .limit(10);

      setBouncesError(!!bouncesQueryError);

      if (bounces) {
        const formattedBounces: BounceAlert[] = bounces.map((b) => ({
          id: b.id,
          email: b.recipient_email,
          subject: b.subject || undefined,
          type: b.bounce_type || 'unknown',
          reason: b.bounce_reason || undefined,
          timestamp: b.bounce_detected_at ?? new Date().toISOString(),
        }));
        setBounceAlerts(formattedBounces);
      }
    } catch (error) {
      log.error('Error loading recent data:', error);
      setEventsError(true);
      setBouncesError(true);
    }
  }, []);

  useEffect(() => {
    loadRecentData();
  }, [loadRecentData]);

  // Realtime listener
  useEffect(() => {
    const channel = supabase
      .channel('dashboard-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tracking_events' },
        async (payload) => {
          const { data: email } = await supabase
            .from('tracked_emails')
            .select('recipient_email, subject')
            .eq('tracking_id', payload.new.tracking_id)
            .single();

          if (email) {
            const newEvent: RealtimeEvent = {
              id: payload.new.id,
              type: payload.new.event_type as RealtimeEvent['type'],
              email: email.recipient_email,
              subject: email.subject || undefined,
              timestamp: payload.new.created_at,
            };
            setRealtimeEvents((prev) => [newEvent, ...prev.slice(0, 19)]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refresh();
      await Promise.all([
        refetchStats(),
        refetchTrends(),
        refetchEmails(),
        loadRecentData(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Gamification
  const [lastVisit, setLastVisit] = useLocalStorage<string>('fuxico-last-visit', '');
  const [streak, setStreak] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const today = new Date().toDateString();
    if (lastVisit) {
      const daysDiff = differenceInDays(new Date(), new Date(lastVisit));
      if (daysDiff === 1) {
        setStreak((prev) => {
          const newStreak = prev + 1;
          if (newStreak % 7 === 0) {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
          }
          return newStreak;
        });
      } else if (daysDiff > 1) {
        setStreak(1);
      }
    } else {
      setStreak(1);
    }
    setLastVisit(today);
    // Executa uma única vez na montagem: calcula o streak com o valor de
    // `lastVisit` daquele instante e o atualiza em seguida.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const userXP = useMemo(() => {
    return metrics.totalEmails * 10 + metrics.totalOpens * 5 + metrics.totalClicks * 15;
  }, [metrics]);

  const currentLevel = Math.floor(userXP / 1000) + 1;
  const xpForNextLevel = 1000;
  const currentLevelXP = userXP - (currentLevel - 1) * 1000;

  return (
    <div className="space-y-6">
      {showConfetti && <Confetti trigger={showConfetti} />}

      {/* Nível, sequência e atualizar numa única linha: os números vêm primeiro */}
      <div className="flex flex-wrap items-center gap-3">
        {isStatsError ? (
          <div className="min-w-[240px] flex-1">
            <ErrorState
              className="py-5"
              title="Não foi possível carregar seus números"
              isRetrying={isStatsFetching}
              onRetry={() => {
                void refetchStats();
                void refetchTrends();
              }}
            />
          </div>
        ) : (
          <>
            <div className="min-w-[240px] flex-1">
              <LevelProgress
                level={currentLevel}
                currentXP={currentLevelXP}
                requiredXP={xpForNextLevel}
                title="Nível"
              />
            </div>
            <StreakIndicator count={streak} />
          </>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Atualizar</span>
        </Button>
      </div>

      {/* Metrics */}
      {isStatsError ? (
        <ErrorState
          title="Não foi possível carregar seus números"
          isRetrying={isStatsFetching}
          onRetry={() => {
            void refetchStats();
            void refetchTrends();
          }}
        />
      ) : (
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" data-tour="stats-cards">
          <MetricCard
            title="Total de Emails"
            value={metrics.totalEmails.toLocaleString('pt-BR')}
            icon={<Mail className="h-5 w-5 text-primary sm:h-6 sm:w-6" />}
            isLoading={isLoadingStats}
          />
          <MetricCard
            title="Aberturas"
            value={metrics.totalOpens.toLocaleString('pt-BR')}
            change={metrics.openRate}
            changeLabel="taxa"
            icon={<Eye className="h-5 w-5 text-info-strong sm:h-6 sm:w-6" />}
            trend={matchFirst(
              [
                [metrics.openRate > 20, () => 'up'],
                [metrics.openRate < 10, () => 'down'],
              ],
              () => 'neutral'
            )}
            isLoading={isLoadingStats}
          />
          <MetricCard
            title="Cliques"
            value={metrics.totalClicks.toLocaleString('pt-BR')}
            change={metrics.clickRate}
            changeLabel="taxa"
            icon={<MousePointerClick className="h-5 w-5 text-success-strong sm:h-6 sm:w-6" />}
            trend={matchFirst(
              [
                [metrics.clickRate > 5, () => 'up'],
                [metrics.clickRate < 2, () => 'down'],
              ],
              () => 'neutral'
            )}
            isLoading={isLoadingStats}
          />
          <MetricCard
            title="Taxa de Bounce"
            value={`${metrics.bounceRate.toFixed(1)}%`}
            icon={<AlertTriangle className="h-5 w-5 text-warning-strong sm:h-6 sm:w-6" />}
            trend={matchFirst(
              [
                [metrics.bounceRate < 2, () => 'up'],
                [metrics.bounceRate > 5, () => 'down'],
              ],
              () => 'neutral'
            )}
            isLoading={isLoadingStats}
          />
        </section>
      )}

      {/* Widgets Grid */}
      <section
        className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6 xl:grid-cols-3"
        data-tour="dashboard-widgets"
      >
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Tendência Semanal
            </CardTitle>
            <CardDescription>Aberturas e cliques nos últimos 7 dias</CardDescription>
          </CardHeader>
          <CardContent>
            <WeeklyTrendChart
              data={chartData}
              isLoading={isLoadingTrends}
              isError={isTrendsError}
              onRetry={() => {
                void refetchTrends();
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              Ações Rápidas
            </CardTitle>
            <CardDescription>Acesso rápido às principais funções</CardDescription>
          </CardHeader>
          <CardContent>
            <QuickActions
              onNavigate={(tabId) => onNavigate?.(tabId)}
              onCreateTracking={onCreateTracking}
              onOpenShortcuts={onOpenShortcuts}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-warning-strong" />
              Atividade em Tempo Real
            </CardTitle>
            <CardDescription>Últimos eventos de tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <RealtimeEvents
              events={realtimeEvents}
              isLoading={isLoadingEmails}
              isError={eventsError}
              onRetry={() => {
                void loadRecentData();
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Alertas de Bounce
            </CardTitle>
            <CardDescription>Emails que falharam na entrega</CardDescription>
          </CardHeader>
          <CardContent>
            <BounceAlerts
              alerts={bounceAlerts}
              isLoading={isLoadingEmails}
              isError={bouncesError}
              onRetry={() => {
                void loadRecentData();
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-info-strong" />
              Estatísticas de Entrega
            </CardTitle>
            <CardDescription>Resumo de deliverability</CardDescription>
          </CardHeader>
          <CardContent>
            {isTrendsError ? (
              <ErrorState
                className="py-4"
                title="Não foi possível carregar as estatísticas"
                isRetrying={isTrendsFetching}
                onRetry={() => {
                  void refetchTrends();
                }}
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 py-2">
                <div className="text-center">
                  <p className="text-2xl font-bold text-info-strong">
                    {trendsSummary?.totalOpens?.toLocaleString('pt-BR') || '-'}
                  </p>
                  <p className="text-xs text-muted-foreground">Aberturas (7d)</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-success-strong">
                    {trendsSummary?.totalClicks?.toLocaleString('pt-BR') || '-'}
                  </p>
                  <p className="text-xs text-muted-foreground">Cliques (7d)</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
