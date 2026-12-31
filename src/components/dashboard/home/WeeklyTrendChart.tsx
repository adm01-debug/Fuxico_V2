import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3 } from 'lucide-react';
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
import { CHART_LEGEND, CHART_MOTION, CHART_TICK, CHART_TOOLTIP } from '@/components/ui/chart';
import { ErrorState } from '@/components/ui/error-state';

interface WeeklyTrendChartProps {
  data: Array<{
    date: string;
    opens: number;
    clicks: number;
    emails: number;
  }>;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function WeeklyTrendChart({ data, isLoading, isError, onRetry }: WeeklyTrendChartProps) {
  if (isLoading) {
    return (
      <div className="flex h-[280px] items-center justify-center">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Não foi possível carregar a tendência semanal"
        description="Verifique a conexão e tente de novo."
        onRetry={onRetry}
        className="h-[280px]"
      />
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex h-[280px] flex-col items-center justify-center text-muted-foreground">
        <BarChart3 className="mb-2 h-10 w-10 opacity-50" />
        <p className="text-sm">Sem dados suficientes</p>
        <p className="text-xs">Envie emails para ver as tendências</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorOpens" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="date" tick={CHART_TICK} className="text-muted-foreground" />
        <YAxis tick={CHART_TICK} className="text-muted-foreground" />
        <Tooltip contentStyle={CHART_TOOLTIP} />
        <Legend wrapperStyle={CHART_LEGEND} />
        <Area
          {...CHART_MOTION}
          type="monotone"
          dataKey="opens"
          name="Aberturas"
          stroke="hsl(var(--primary))"
          fillOpacity={1}
          fill="url(#colorOpens)"
        />
        <Area
          {...CHART_MOTION}
          type="monotone"
          dataKey="clicks"
          name="Cliques"
          stroke="hsl(var(--chart-3))"
          fillOpacity={1}
          fill="url(#colorClicks)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
