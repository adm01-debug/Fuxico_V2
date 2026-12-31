import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, MousePointerClick, AlertTriangle, Mail, FileText, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ErrorState } from '@/components/ui/error-state';
import type { RealtimeEvent } from './types';

interface RealtimeEventsProps {
  events: RealtimeEvent[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const EVENT_CONFIG = {
  open: { icon: Eye, color: 'text-info-strong', label: 'Abertura' },
  click: { icon: MousePointerClick, color: 'text-success-strong', label: 'Clique' },
  bounce: { icon: AlertTriangle, color: 'text-destructive-strong', label: 'Bounce' },
  document_view: { icon: FileText, color: 'text-accent-strong', label: 'Documento' },
} as const;

export function RealtimeEvents({ events, isLoading, isError, onRetry }: RealtimeEventsProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-lg bg-muted/50 p-3 xl:gap-4 xl:p-4"
          >
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Não foi possível carregar os eventos"
        description="Verifique a conexão e tente de novo."
        onRetry={onRetry}
        className="py-6"
      />
    );
  }

  if (events.length === 0) {
    return (
      <div
        role="region"
        aria-label="DashboardHome"
        className="flex flex-col items-center justify-center py-8 text-muted-foreground"
      >
        <Zap className="mb-2 h-8 w-8 opacity-50" />
        <p className="text-sm">Nenhum evento recente</p>
        <p className="text-xs">Eventos aparecerão aqui em tempo real</p>
      </div>
    );
  }

  return (
    <div
      className="max-h-[320px] overflow-y-auto"
      tabIndex={0}
      role="region"
      aria-label="Últimos eventos"
    >
      <div className="space-y-2 pr-4">
        {events.map((event) => {
          const config = EVENT_CONFIG[event.type] || { icon: Mail, color: '', label: 'Evento' };
          const Icon = config.icon;
          return (
            <div
              key={event.id}
              className="flex items-center gap-3 rounded-lg bg-muted/30 p-3 transition-colors hover:bg-muted/50"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background">
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{event.email}</p>
                {event.subject && (
                  <p className="truncate text-xs text-muted-foreground">{event.subject}</p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 whitespace-nowrap">
                <Badge variant="outline" className="text-xs">
                  {config.label}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(event.timestamp), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
