import { Badge } from '@/components/ui/badge';
import {
  Shield,
  Key,
  Monitor,
  LogIn,
  LogOut,
  Settings,
  AlertTriangle,
  Clock,
  MapPin,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { matchFirst } from '@/lib/variant';

interface SecurityEventsListProps {
  limit?: number;
}

export function SecurityEventsList({ limit = 10 }: SecurityEventsListProps) {
  const { user } = useAuth();

  const { data: events, isLoading, isError, refetch } = useQuery({
    queryKey: ['securityEvents', 'all', user?.id, limit],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('security_events')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  type EventConfigIcon =
    | typeof LogIn
    | typeof LogOut
    | typeof AlertTriangle
    | typeof Shield
    | typeof Key
    | typeof Settings
    | typeof Monitor;

  const getEventConfig = (
    eventType: string,
    severity: string
  ): { icon: EventConfigIcon; color: string; label: string } => {
    const configs: Record<string, { icon: EventConfigIcon; color: string; label: string }> = {
      login: { icon: LogIn, color: 'text-success-strong', label: 'Login realizado' },
      logout: { icon: LogOut, color: 'text-info-strong', label: 'Logout realizado' },
      failed_login: { icon: AlertTriangle, color: 'text-warning-strong', label: 'Login falhou' },
      mfa_enabled: { icon: Shield, color: 'text-success-strong', label: 'MFA ativado' },
      mfa_disabled: { icon: Shield, color: 'text-warning-strong', label: 'MFA desativado' },
      mfa_verified: { icon: Key, color: 'text-success-strong', label: 'MFA verificado' },
      password_change: { icon: Key, color: 'text-info-strong', label: 'Senha alterada' },
      email_change: { icon: Settings, color: 'text-info-strong', label: 'Email alterado' },
      new_device: { icon: Monitor, color: 'text-warning-strong', label: 'Novo dispositivo' },
      session_terminated: { icon: LogOut, color: 'text-warning-strong', label: 'Sessão encerrada' },
      reauthentication: { icon: Key, color: 'text-info-strong', label: 'Reautenticação' },
      backup_codes_regenerated: {
        icon: Key,
        color: 'text-info-strong',
        label: 'Códigos regenerados',
      },
    };

    return (
      configs[eventType] || {
        icon: Shield,
        color: severity === 'error' ? 'text-destructive' : 'text-muted-foreground',
        label: eventType,
      }
    );
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'error':
        return (
          <Badge variant="destructive" className="text-xs">
            Crítico
          </Badge>
        );
      case 'warning':
        return (
          <Badge variant="secondary" className="text-xs">
            Atenção
          </Badge>
        );
      case 'info':
        return (
          <Badge variant="outline" className="text-xs">
            Info
          </Badge>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="w-42 h-4" />
            </div>
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        type="insights"
        size="sm"
        title="Não foi possível carregar os eventos de segurança"
        description="Verifique a conexão e tente de novo."
        action={
          <Button variant="outline" onClick={() => void refetch()}>
            Tentar de novo
          </Button>
        }
      />
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className="py-6 text-center text-muted-foreground">
        <Shield className="mx-auto mb-2 h-8 w-8 opacity-50" />
        <p>Nenhum evento de segurança registrado</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute bottom-0 left-4 top-0 w-px bg-border" />

      <div className="space-y-4">
        {events.map((event) => {
          const config = getEventConfig(event.event_type, event.severity);
          const Icon = config.icon;
          const metadata = event.metadata as Record<string, string | undefined> | null;

          return (
            <div key={event.id} className="relative flex items-start gap-4 pl-8">
              {/* Timeline dot */}
              <div
                className={`absolute left-0 rounded-full border-2 bg-background p-2 ${matchFirst(
                  [
                    [event.severity === 'error', () => 'border-destructive'],
                    [event.severity === 'warning', () => 'border-warning/30'],
                  ],
                  () => 'border-border'
                )}`}
              >
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>

              <div className="min-w-0 flex-1 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{config.label}</p>
                  {getSeverityBadge(event.severity)}
                </div>

                <p className="mt-1 text-sm text-muted-foreground">{event.description}</p>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {format(new Date(event.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </span>
                  {event.ip_address && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {event.ip_address}
                    </span>
                  )}
                  {metadata?.browser && (
                    <span className="flex items-center gap-1">
                      <Monitor className="h-4 w-4" />
                      {metadata.browser}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
