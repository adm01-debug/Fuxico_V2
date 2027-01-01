import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { MonthlyTrackingStat } from '@/hooks/use-tracking-monthly-stats';
import { CHART_LEGEND, CHART_MOTION, CHART_TICK, CHART_TOOLTIP } from '@/components/ui/chart';

interface TrackingMonthlyChartProps {
  data: MonthlyTrackingStat[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function TrackingMonthlyChart({
  data,
  isLoading,
  isError,
  onRetry,
  isRetrying,
}: TrackingMonthlyChartProps) {
  if (isLoading) {
    return (
      <div className="flex h-[280px] items-center justify-center">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex h-[280px] flex-col items-center justify-center gap-2 text-muted-foreground"
      >
        <p className="text-sm">Não foi possível carregar o histórico mensal</p>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? 'Tentando…' : 'Tentar de novo'}
          </Button>
        )}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex h-[280px] flex-col items-center justify-center text-muted-foreground">
        <BarChart3 className="mb-2 h-10 w-10 opacity-50" />
        <p className="text-sm">Sem eventos no período</p>
        <p className="text-xs">
          Aberturas e cliques aparecem aqui quando seus e-mails forem rastreados
        </p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="monthlyOpens" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="monthlyClicks" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="monthlyBounces" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="label" tick={CHART_TICK} className="text-muted-foreground" />
        <YAxis allowDecimals={false} tick={CHART_TICK} className="text-muted-foreground" />
        <Tooltip contentStyle={CHART_TOOLTIP} />
        <Legend wrapperStyle={CHART_LEGEND} />
        <Area
          {...CHART_MOTION}
          type="monotone"
          dataKey="opens"
          name="Aberturas"
          stroke="hsl(var(--primary))"
          fillOpacity={1}
          fill="url(#monthlyOpens)"
        />
        <Area
          {...CHART_MOTION}
          type="monotone"
          dataKey="clicks"
          name="Cliques"
          stroke="hsl(var(--chart-3))"
          fillOpacity={1}
          fill="url(#monthlyClicks)"
        />
        <Area
          {...CHART_MOTION}
          type="monotone"
          dataKey="bounces"
          name="Devoluções"
          stroke="hsl(var(--chart-5))"
          fillOpacity={1}
          fill="url(#monthlyBounces)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
