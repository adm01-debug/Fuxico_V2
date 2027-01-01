import { memo } from 'react';
import { pct } from '@/lib/br-formats';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { TrendingUp, TrendingDown, Minus, Brain, Info } from 'lucide-react';
import { useTrendPrediction } from '@/hooks/use-trend-prediction';
import { Skeleton } from '@/components/ui/skeleton';
import { TooltipWrapper } from '@/components/ui/tooltip-wrapper';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  ReferenceArea,
  Legend,
} from 'recharts';
import { CHART_LEGEND, CHART_MOTION, CHART_TICK, CHART_TOOLTIP } from '@/components/ui/chart';

function TrendIcon({ trend }: { trend: 'up' | 'down' | 'stable' }) {
  if (trend === 'up') return <TrendingUp className="h-4 w-4 text-success-strong" />;
  if (trend === 'down') return <TrendingDown className="h-4 w-4 text-destructive" />;
  return <Minus className="h-4 w-4 text-muted-foreground" />;
}

function TrendBadge({ trend, metric }: { trend: 'up' | 'down' | 'stable'; metric: string }) {
  const labels = { up: 'Crescente', down: 'Decrescente', stable: 'Estável' };
  const descriptions = {
    up: `A performance de ${metric} está aumentando em relação ao período anterior.`,
    down: `A performance de ${metric} está diminuindo. Considere revisar sua estratégia.`,
    stable: `A performance de ${metric} está consistente.`,
  };
  const variants: Record<string, 'default' | 'destructive' | 'secondary'> = {
    up: 'default',
    down: 'destructive',
    stable: 'secondary',
  };

  return (
    <TooltipWrapper content={descriptions[trend]}>
      <Badge variant={variants[trend]} className="cursor-help gap-1 text-xs">
        <TrendIcon trend={trend} />
        {labels[trend]}
      </Badge>
    </TooltipWrapper>
  );
}

function TrendPredictionTabBase() {
  const { data, isLoading, error, refetch } = useTrendPrediction();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-8">
          <EmptyState
            type="analytics"
            size="sm"
            title="Não foi possível carregar as tendências"
            description="Verifique sua conexão e tente de novo."
            action={
              <Button variant="outline" onClick={() => refetch()}>
                Tentar de novo
              </Button>
            }
          />
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return null;
  }

  const hasActivity = data.historical.some((d) => d.emails > 0 || d.opens > 0 || d.clicks > 0);

  if (!hasActivity) {
    return (
      <Card>
        <CardContent className="p-8">
          <EmptyState
            type="analytics"
            title="Ainda não há dados para prever"
            description="A previsão aparece depois dos primeiros dias com e-mails rastreados."
          />
        </CardContent>
      </Card>
    );
  }

  // Merge historical + predictions for chart
  const chartData = [
    ...data.historical.map((d) => ({
      date: format(parseISO(d.date), 'dd/MM/yyyy', { locale: ptBR }), // data no formato YYYY-MM-DD
      emails: d.emails,
      opens: d.opens,
      clicks: d.clicks,
      type: 'historical',
    })),
    ...data.predictions.map((d) => ({
      date: format(parseISO(d.date), 'dd/MM/yyyy', { locale: ptBR }),
      emails: d.predictedEmails,
      opens: d.predictedOpens,
      clicks: d.predictedClicks,
      type: 'prediction',
    })),
  ];

  const todayIdx = data.historical.length - 1;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Previsão de Tendências
          </CardTitle>
          <CardDescription>
            Previsão de métricas futuras baseada em análise de dados históricos
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Trend Summary */}
          <div className="mb-6 grid gap-2 sm:grid-cols-3 sm:gap-4">
            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3 sm:block sm:p-4 sm:text-center">
              <p className="text-xs text-muted-foreground sm:mb-1">Emails</p>
              <TrendBadge trend={data.summary.emailsTrend} metric="emails" />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3 sm:block sm:p-4 sm:text-center">
              <p className="text-xs text-muted-foreground sm:mb-1">Aberturas</p>
              <TrendBadge trend={data.summary.opensTrend} metric="aberturas" />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3 sm:block sm:p-4 sm:text-center">
              <p className="text-xs text-muted-foreground sm:mb-1">Cliques</p>
              <TrendBadge trend={data.summary.clicksTrend} metric="cliques" />
            </div>
          </div>

          {/* Forecast Stats */}
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div className="rounded-lg border p-4">
              <p className="text-xs text-muted-foreground">Taxa de Abertura Prevista (7d)</p>
              <p className="text-2xl font-bold text-primary">
                {pct(data.summary.predictedOpenRate)}
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-xs text-muted-foreground">Taxa de Cliques Prevista (7d)</p>
              <p className="text-2xl font-bold text-primary">
                {pct(data.summary.predictedClickRate)}
              </p>
            </div>
          </div>

          {/* Chart */}
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorEmails" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorOpens" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" tick={CHART_TICK} tickFormatter={(v) => String(v).slice(0, 5)} />
                <YAxis className="text-xs" tick={CHART_TICK} />
                <Tooltip contentStyle={CHART_TOOLTIP} />
                <ReferenceArea
                  x1={chartData[todayIdx]?.date}
                  fill="hsl(var(--muted))"
                  fillOpacity={0.5}
                  label={{ value: 'Previsão', position: 'insideTop', ...CHART_TICK }}
                />
                <ReferenceLine
                  x={chartData[todayIdx]?.date}
                  stroke="hsl(var(--muted-foreground))"
                  strokeDasharray="5 5"
                  label={{ value: 'Hoje', position: 'insideTopLeft', ...CHART_TICK }}
                />
                <Legend {...CHART_LEGEND} />
                <Area
                  {...CHART_MOTION}
                  type="monotone"
                  dataKey="emails"
                  stroke="hsl(var(--muted-foreground))"
                  fill="url(#colorEmails)"
                  name="Emails"
                />
                <Area
                  {...CHART_MOTION}
                  type="monotone"
                  dataKey="opens"
                  stroke="hsl(var(--chart-1))"
                  fill="url(#colorOpens)"
                  name="Aberturas"
                />
                <Area
                  {...CHART_MOTION}
                  type="monotone"
                  dataKey="clicks"
                  stroke="hsl(var(--chart-2))"
                  fill="transparent"
                  name="Cliques"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Prediction Details */}
          <div className="mt-6">
            <div className="mb-3 flex items-center gap-2">
              <h4 className="text-sm font-medium">Previsões para os Próximos 7 Dias</h4>
              <TooltipWrapper content="Previsões geradas via regressão linear baseada nos últimos 30 dias de interações.">
                <Info className="h-4 w-4 cursor-help text-muted-foreground" />
              </TooltipWrapper>
            </div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-7">
              {data.predictions.map((p, i) => (
                <motion.div
                  key={p.date}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-lg border p-2 text-center transition-colors hover:bg-muted/50"
                >
                  <p className="text-xs text-muted-foreground">{format(parseISO(p.date), 'dd/MM', { locale: ptBR })}</p>
                  <p className="text-sm font-bold">{p.predictedEmails}</p>
                  <p className="text-xs text-success-strong">{p.predictedOpens} aberturas</p>
                  <TooltipWrapper content={`Grau de confiança estatística: ${p.confidence}%`}>
                    <Badge variant="outline" className="mt-1 cursor-help text-xs">
                      {p.confidence}%
                    </Badge>
                  </TooltipWrapper>
                </motion.div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export const TrendPredictionTab = memo(TrendPredictionTabBase);
export default TrendPredictionTab;
