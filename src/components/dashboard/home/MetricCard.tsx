import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MetricCardProps } from './types';
import { matchFirst } from '@/lib/variant';

function MiniSparkline({
  data,
  color = 'hsl(var(--primary))',
}: {
  data: number[];
  color?: string;
}) {
  if (!data || data.length < 2) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 60;
  const height = 24;
  const padding = 2;

  const points = data
    .map((val, i) => {
      const x = padding + (i / (data.length - 1)) * (width - padding * 2);
      const y = height - padding - ((val - min) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id="sparklineGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points={`${padding},${height - padding} ${points} ${width - padding},${height - padding}`}
        fill="url(#sparklineGradient)"
      />
    </svg>
  );
}

function AnimatedNumber({ value, className }: { value: number | string; className?: string }) {
  return (
    <motion.span
      key={value.toString()}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={className}
    >
      {typeof value === 'number' ? value.toLocaleString('pt-BR') : value}
    </motion.span>
  );
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  trend = 'neutral',
  isLoading,
  className = '',
  sparklineData,
}: MetricCardProps) {
  if (isLoading) {
    return (
      <Card role="region" aria-label="Estatísticas" className={cn('h-full', className)}>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3 w-12" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const trendColor = matchFirst(
    [
      [trend === 'up', () => 'text-success-strong'],
      [trend === 'down', () => 'text-destructive-strong'],
    ],
    () => 'text-muted-foreground'
  );
  const trendBg = matchFirst(
    [
      [trend === 'up', () => 'bg-success/10'],
      [trend === 'down', () => 'bg-destructive/10'],
    ],
    () => 'bg-muted'
  );

  return (
    <Card
      role="region"
      aria-label="Estatísticas"
      className={cn('h-full border-border/60', className)}
    >
      <CardContent className="p-4">
        <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
          {icon && <span className="flex-shrink-0 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
          <p className="truncate text-sm font-medium">{title}</p>
          {sparklineData && sparklineData.length > 0 && (
            <MiniSparkline
              data={sparklineData}
              color={matchFirst(
                [
                  [trend === 'up', () => 'hsl(var(--chart-3))'],
                  [trend === 'down', () => 'hsl(var(--chart-5))'],
                ],
                () => 'hsl(var(--primary))'
              )}
            />
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <AnimatedNumber
            value={value}
            className="min-w-0 text-xl font-bold tabular-nums tracking-tight md:text-2xl"
          />
          {change !== undefined && (
            <span
              className={cn(
                'flex items-center gap-0.5 rounded-md px-2 py-0.5 text-xs font-medium',
                trendBg,
                trendColor
              )}
            >
              {trend === 'up' && <ArrowUpRight className="h-4 w-4" />}
              {trend === 'down' && <ArrowDownRight className="h-4 w-4" />}
              {change > 0 ? '+' : ''}
              {change}%
            </span>
          )}
          {changeLabel && <span className="text-xs text-muted-foreground">{changeLabel}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
