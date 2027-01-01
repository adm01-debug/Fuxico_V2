import { Card, CardContent } from '@/components/ui/card';
import { Shield, Monitor, Key, AlertTriangle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';

export function SecurityOverviewCards() {
  const { user } = useAuth();

  const { data: sessionsCount, isLoading: loadingSessions, isError: errorSessions } = useQuery({
    queryKey: ['activeSessions', 'count', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count, error } = await supabase
        .from('active_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gt('expires_at', new Date().toISOString());
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const { data: mfaSettings, isLoading: loadingMFA, isError: errorMFA } = useQuery({
    queryKey: ['mfaSettings', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from('mfa_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: alertsCount, isLoading: loadingAlerts, isError: errorAlerts } = useQuery({
    queryKey: ['securityAlerts', 'count', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count, error } = await supabase
        .from('security_events')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('severity', 'warning')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const { data: loginAttempts, isLoading: loadingAttempts, isError: errorAttempts } = useQuery({
    queryKey: ['loginAttempts', 'recent', user?.id],
    queryFn: async () => {
      if (!user?.email) return { success: 0, failed: 0 };
      const { data, error } = await supabase
        .from('login_attempts')
        .select('success')
        .eq('email', user.email.toLowerCase())
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
      if (error) throw error;
      const success = data?.filter((a) => a.success).length || 0;
      const failed = data?.filter((a) => !a.success).length || 0;
      return { success, failed };
    },
    enabled: !!user?.email,
  });

  const mfaLastUseLabel = `Último uso: ${mfaSettings?.last_verified_at ? 'Recente' : 'N/A'}`;

  const cards = [
    errorMFA
      ? {
          title: 'Status de Segurança',
          value: '—',
          description: 'Não foi possível carregar',
          icon: Shield,
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          loading: loadingMFA,
        }
      : {
          title: 'Status de Segurança',
          value: mfaSettings?.is_enabled ? 'Protegido' : 'Básico',
          description: mfaSettings?.is_enabled ? 'MFA ativo' : 'Ative o MFA para maior proteção',
          icon: Shield,
          color: mfaSettings?.is_enabled ? 'text-success-strong' : 'text-warning-strong',
          bgColor: mfaSettings?.is_enabled ? 'bg-success/10' : 'bg-warning/10',
          loading: loadingMFA,
        },
    errorSessions
      ? {
          title: 'Sessões Ativas',
          value: '—',
          description: 'Não foi possível carregar',
          icon: Monitor,
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          loading: loadingSessions,
        }
      : {
          title: 'Sessões Ativas',
          value: sessionsCount?.toString() || '0',
          description: 'Dispositivos conectados',
          icon: Monitor,
          color: 'text-info-strong',
          bgColor: 'bg-info/10/10',
          loading: loadingSessions,
        },
    errorMFA
      ? {
          title: 'Autenticação MFA',
          value: '—',
          description: 'Não foi possível carregar',
          icon: Key,
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          loading: loadingMFA,
        }
      : {
          title: 'Autenticação MFA',
          value: mfaSettings?.is_enabled ? 'Ativo' : 'Inativo',
          description: mfaSettings?.is_enabled ? mfaLastUseLabel : 'Configure para maior segurança',

          icon: Key,
          color: mfaSettings?.is_enabled ? 'text-success-strong' : 'text-muted-foreground',
          bgColor: mfaSettings?.is_enabled ? 'bg-success/10' : 'bg-muted/50',
          loading: loadingMFA,
        },
    errorAlerts || errorAttempts
      ? {
          title: 'Alertas (7 dias)',
          value: '—',
          description: 'Não foi possível carregar',
          icon: AlertTriangle,
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          loading: loadingAlerts || loadingAttempts,
        }
      : {
          title: 'Alertas (7 dias)',
          value: alertsCount?.toString() || '0',
          description: loginAttempts?.failed
            ? `${loginAttempts.failed} tentativas falhas (24h)`
            : 'Nenhuma tentativa falha',
          icon: AlertTriangle,
          color: alertsCount && alertsCount > 0 ? 'text-warning-strong' : 'text-success-strong',
          bgColor: alertsCount && alertsCount > 0 ? 'bg-warning/10' : 'bg-success/10',
          loading: loadingAlerts || loadingAttempts,
        },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((card, index) => (
        <Card key={index}>
          <CardContent className="p-3 sm:p-4 lg:pt-6">
            {card.loading ? (
              <div className="space-y-2">
                <Skeleton className="h-3 w-16 sm:h-4 sm:w-24" />
                <Skeleton className="h-6 w-12 sm:h-8 sm:w-16" />
                <Skeleton className="h-2.5 w-20 sm:h-3 sm:w-32" />
              </div>
            ) : (
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5 sm:space-y-1">
                  <p className="truncate text-xs font-medium text-muted-foreground sm:text-xs lg:text-sm">
                    {card.title}
                  </p>
                  <p className="truncate text-lg font-bold sm:text-xl lg:text-2xl">{card.value}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground sm:text-xs lg:text-xs">
                    {card.description}
                  </p>
                </div>
                <div className={`shrink-0 rounded-lg p-2 sm:p-2 ${card.bgColor}`}>
                  <card.icon className={`h-4 w-4 sm:h-4 sm:w-4 lg:h-5 lg:w-5 ${card.color}`} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
