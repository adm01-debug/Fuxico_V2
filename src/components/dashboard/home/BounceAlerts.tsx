import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ErrorState } from '@/components/ui/error-state';
import type { BounceAlert } from './types';

interface BounceAlertsProps {
  alerts: BounceAlert[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function BounceAlerts({ alerts, isLoading, isError, onRetry }: BounceAlertsProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 xl:p-4"
          >
            <div className="flex items-start gap-2">
              <Skeleton className="h-5 w-5" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="w-42 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Não foi possível carregar os alertas"
        description="Verifique a conexão e tente de novo."
        onRetry={onRetry}
        className="py-6"
      />
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-muted-foreground">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-success/10">
          <TrendingUp className="h-5 w-5 text-success-strong" />
        </div>
        <p className="text-sm font-medium text-success-strong">Nenhuma devolução recente</p>
        <p className="text-xs">Seus e-mails estão sendo entregues corretamente</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[200px]">
      <div className="space-y-2 pr-4">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 xl:p-4"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{alert.email}</p>
                {alert.subject && (
                  <p className="truncate text-xs text-muted-foreground">{alert.subject}</p>
                )}
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="destructive" className="text-xs">
                    {alert.type}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(alert.timestamp), {
                      addSuffix: true,
                      locale: ptBR,
                    })}
                  </span>
                </div>
                {alert.reason && (
                  <p className="mt-1 truncate text-xs text-destructive/80">{alert.reason}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
