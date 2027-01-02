import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useSequenceStats } from '@/features/sequences/hooks/useSequenceStats';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CHART_MOTION, CHART_TICK } from '@/components/ui/chart';

export function SequenceStatsChart() {
  const { data: stats, isLoading, isError, refetch } = useSequenceStats(30);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Evolução de Inscrições e Respostas</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Evolução de Inscrições e Respostas</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            Não foi possível carregar o gráfico
            <Button variant="ghost" size="sm" onClick={() => refetch()}>
              Tentar de novo
            </Button>
          </p>
        </CardContent>
      </Card>
    );
  }

  const chartData =
    stats?.map((s) => ({
      ...s,
      displayDate: format(parseISO(s.date), 'dd/MM', { locale: ptBR }),
    })) || [];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="font-medium">
          Evolução de Inscrições e Respostas (últimos 30 dias)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEnrollments" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorReplies" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="displayDate"
                tick={CHART_TICK}
                tickLine={false}
                axisLine={false}
                className="text-muted-foreground"
              />
              <YAxis
                tick={CHART_TICK}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                className="text-muted-foreground"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--popover-foreground))',
                }}
                labelFormatter={(label) => `Data: ${label}`}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                {...CHART_MOTION}
                type="monotone"
                dataKey="enrollments"
                name="Inscrições"
                stroke="hsl(var(--primary))"
                fillOpacity={1}
                fill="url(#colorEnrollments)"
                strokeWidth={2}
              />
              <Area
                {...CHART_MOTION}
                type="monotone"
                dataKey="replies"
                name="Respostas"
                stroke="hsl(var(--chart-3))"
                fillOpacity={1}
                fill="url(#colorReplies)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
