// =============================================================================
// FUXICO - Smart Contact Segmentation Tab
// =============================================================================

import { useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Users,
  Flame,
  Snowflake,
  TrendingUp,
  UserX,
  RefreshCw,
  Eye,
  MousePointerClick,
  Loader2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { matchFirst } from '@/lib/variant';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { toast } from 'sonner';
import { useIsAdmin } from '@/hooks';
import {
  useContactScores,
  useRecalculateScores,
  type ContactScore,
} from '@/hooks/use-lead-scoring';
import { CHART_LEGEND, CHART_MOTION, CHART_TOOLTIP } from '@/components/ui/chart';

import { plural } from '@/lib/br-formats';
interface Segment {
  id: string;
  name: string;
  description: string;
  icon: typeof Users;
  color: string;
  bgColor: string;
  /** null quando a linha nao veio da tabela contact_scores */
  count: number | null;
  /** null quando nao ha total valido (nenhum contato classificado) */
  percentage: number | null;
  /** null quando nao existe denominador (ninguem recebeu e-mail no segmento) */
  avgOpenRate: number | null;
  avgClickRate: number | null;
  criteria: string[];
}

/**
 * Mapa entre os valores aceitos por `contact_scores.score_level`
 * (constraint contact_scores_score_level_check) e os cards da tela.
 */
const SCORE_LEVELS = ['hot', 'warm', 'cool', 'cold'] as const;
type ScoreLevel = (typeof SCORE_LEVELS)[number];

function levelOf(row: ContactScore): ScoreLevel | null {
  const raw = (row.score_level ?? '').trim().toLowerCase();
  return (SCORE_LEVELS as readonly string[]).includes(raw) ? (raw as ScoreLevel) : null;
}

function measured(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function addMeasured(acc: number | null, value: number | null | undefined): number | null {
  const v = measured(value);
  if (acc === null || v === null) return null;
  return acc + v;
}

function rate(numerator: number | null, sent: number | null): number | null {
  if (numerator === null || sent === null || sent <= 0) return null;
  return Math.round((numerator / sent) * 1000) / 10;
}

function pct(count: number | null, total: number | null): number {
  if (count === null || total === null || total <= 0) return 0;
  return Math.round((count / total) * 100);
}

function formatRate(value: number | null): string {
  return value === null ? '—' : `${value}%`;
}

export default function SmartSegmentationTab() {
  const { data: isAdmin, isLoading: isLoadingRole } = useIsAdmin();
  const {
    data: contacts,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useContactScores({
    enabled: isAdmin === true,
  });
  const recalculate = useRecalculateScores();
  // A RPC recalculate_all_contact_scores exige identidade, nao papel: a UI nao
  // pode oferecer o gatilho para quem nao gerencia a base.

  const rows = useMemo<ContactScore[]>(() => contacts ?? [], [contacts]);

  /** Contagem e taxas reais por nivel de score. Nada e estimado. */
  const byLevel = useMemo(() => {
    const acc = new Map<
      ScoreLevel,
      {
        count: number | null;
        opens: number | null;
        clicks: number | null;
        sent: number | null;
        uniqueOpens: number | null;
      }
    >();
    for (const level of SCORE_LEVELS) {
      acc.set(level, { count: 0, opens: 0, clicks: 0, sent: 0, uniqueOpens: 0 });
    }
    for (const row of rows) {
      const level = levelOf(row);
      if (!level) continue;
      const bucket = acc.get(level);
      if (!bucket) continue;
      bucket.count = (bucket.count ?? 0) + 1;
      // Campo ausente/invalido: sem medicao, descarta o bucket inteiro das taxas
      bucket.opens = addMeasured(bucket.opens, row.total_opens);
      bucket.clicks = addMeasured(bucket.clicks, row.total_clicks);
      bucket.sent = addMeasured(bucket.sent, row.total_emails_sent);
      bucket.uniqueOpens = addMeasured(bucket.uniqueOpens, row.unique_opens);
    }
    return acc;
  }, [rows]);

  // So contatos com score_level valido formam o denominador dos percentuais.
  const classifiedContacts = Array.from(byLevel.values()).reduce(
    (sum, b) => sum + (b.count ?? 0),
    0
  );
  const totalContacts = rows.length;

  const segments: Segment[] = useMemo(() => {
    const build = (config: {
      id: string;
      level: ScoreLevel;
      name: string;
      description: string;
      icon: typeof Users;
      color: string;
      bgColor: string;
      criteria: string[];
    }): Segment | null => {
      const bucket = byLevel.get(config.level);
      if (!bucket) return null;
      return {
        id: config.id,
        name: config.name,
        description: config.description,
        icon: config.icon,
        color: config.color,
        bgColor: config.bgColor,
        count: bucket.count,
        percentage: pct(bucket.count, classifiedContacts),
        avgOpenRate: rate(bucket.uniqueOpens, bucket.sent),
        avgClickRate: rate(bucket.clicks, bucket.sent),
        criteria: config.criteria,
      };
    };

    return [
      build({
        id: 'hot',
        level: 'hot',
        name: 'Engajados (Hot)',
        description: 'Contatos altamente engajados que abrem e clicam regularmente',
        icon: Flame,
        color: 'text-destructive-strong',
        bgColor: 'bg-destructive/10',
        criteria: ['Score "hot"', 'Engajamento alto', 'Interação recente'],
      }),
      build({
        id: 'warm',
        level: 'warm',
        name: 'Interessados (Warm)',
        description: 'Contatos com engajamento moderado, potencial para conversão',
        icon: TrendingUp,
        color: 'text-warning-strong',
        bgColor: 'bg-warning/10',
        criteria: ['Score "warm"', 'Engajamento moderado', 'Interação parcial'],
      }),
      build({
        id: 'cool',
        level: 'cool',
        name: 'Frios (Cool)',
        description: 'Contatos com baixo engajamento, precisam de reengajamento',
        icon: Snowflake,
        color: 'text-info-strong',
        bgColor: 'bg-info/10/10',
        criteria: ['Score "cool"', 'Engajamento baixo', 'Poucas interações'],
      }),
      build({
        id: 'cold',
        level: 'cold',
        name: 'Inativos (Cold)',
        description: 'Contatos sem atividade recente, considerar limpeza de lista',
        icon: UserX,
        color: 'text-muted-foreground',
        bgColor: 'bg-muted',
        criteria: ['Score "cold"', 'Sem atividade recente', 'Possível bounce'],
      }),
    ].filter((segment): segment is Segment => segment !== null);
  }, [byLevel, classifiedContacts]);

  const pieData = useMemo(
    () =>
      segments
        .filter((s) => (s.count ?? 0) > 0)
        .map((s) => ({
          name: s.name.split(' ')[0],
          value: s.count,
          color: matchFirst(
            [
              [s.id === 'hot', () => 'hsl(var(--chart-5))'],
              [s.id === 'warm', () => 'hsl(var(--chart-4))'],
              [s.id === 'cool', () => 'hsl(var(--chart-1))'],
            ],
            () => 'hsl(var(--muted-foreground))'
          ),
        })),
    [segments]
  );

  /** Recomendacoes sao acoes, sem promessa percentual: nao ha medicao que as sustente. */
  const recommendations = useMemo(() => {
    const find = (id: string) => {
      const segment = segments.find((s) => s.id === id);
      return { count: segment && segment.count !== null ? String(segment.count) : '--' };
    };
    return [
      {
        segment: 'Engajados',
        count: find('hot').count,
        action: 'Envie conteúdo exclusivo e ofertas premium',
        priority: 'high',
      },
      {
        segment: 'Interessados',
        count: find('warm').count,
        action: 'Crie sequência de nurturing com conteúdo educativo',
        priority: 'high',
      },
      {
        segment: 'Frios',
        count: find('cool').count,
        action: 'Campanha de reengajamento com assunto personalizado',
        priority: 'medium',
      },
      {
        segment: 'Inativos',
        count: find('cold').count,
        action: 'Campanha de reconfirmação ou limpeza de lista',
        priority: 'low',
      },
    ];
  }, [segments]);

  const handleRecalculate = useCallback(async () => {
    try {
      const processed = await recalculate.mutateAsync();
      toast.success('Segmentação recalculada', {
        description: `${plural(processed, 'contato reclassificado', 'contatos reclassificados')} com base nos eventos registrados.`,
      });
    } catch (error) {
      toast.error('Não foi possível recalcular', {
        description: error instanceof Error ? error.message : 'Tente novamente em instantes.',
      });
    }
  }, [recalculate]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-info/20 to-info/20 p-2">
            <Users className="h-6 w-6 text-info-strong" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Segmentação Inteligente</h2>
            <p className="text-sm text-muted-foreground">Carregando contatos classificados…</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-info/20 to-info/20 p-2">
            <Users className="h-6 w-6 text-info-strong" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Segmentação Inteligente</h2>
          </div>
        </div>
        <Card>
          <CardContent>
            <ErrorState
              title="Não foi possível carregar os segmentos"
              description="Os segmentos dependem dos contatos pontuados. Verifique sua conexão e tente de novo."
              isRetrying={isFetching}
              onRetry={() => void refetch()}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-info/20 to-info/20 p-2">
            <Users className="h-6 w-6 text-info-strong" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Segmentação Inteligente</h2>
            <p className="text-sm text-muted-foreground">
              Agrupamento automático por nível de engajamento
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            {recalculate.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {plural(totalContacts, 'contato')}
          </Badge>
          {!isLoadingRole && isAdmin && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={handleRecalculate}
              disabled={recalculate.isPending}
            >
              {recalculate.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Recalcular
            </Button>
          )}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          type="leads"
          size="sm"
          title="Nenhum contato pontuado ainda"
          description="Os grupos aparecem quando seus contatos abrirem ou clicarem em e-mails rastreados."
          action={
            isAdmin ? { label: 'Recalcular segmentação', onClick: handleRecalculate } : undefined
          }
        />
      ) : (
        <>
          {/* Segments Overview */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {segments.map((segment, i) => (
              <motion.div
                key={segment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardContent className="p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <div className={cn('rounded-lg p-2', segment.bgColor)}>
                        <segment.icon className={cn('h-4 w-4', segment.color)} />
                      </div>
                      <span className="text-sm font-medium">{segment.name.split(' ')[0]}</span>
                    </div>
                    <div className="text-2xl font-bold">
                      {segment.count === null ? '--' : segment.count}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {segment.percentage === null
                        ? '-- do total'
                        : `${segment.percentage}% do total`}
                    </p>
                    <div className="mt-3 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Eye className="h-4 w-4" /> Abertura
                        </span>
                        <span className="font-medium">{formatRate(segment.avgOpenRate)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <MousePointerClick className="h-4 w-4" /> Cliques
                        </span>
                        <span className="font-medium">{formatRate(segment.avgClickRate)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Distribuição dos Segmentos</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      {...CHART_MOTION}
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CHART_TOOLTIP} />
                    <Legend wrapperStyle={CHART_LEGEND} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Recomendações por Segmento
                </CardTitle>
                <CardDescription>Ações sugeridas para cada nível de engajamento</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recommendations.map((rec, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <Badge
                        variant={matchFirst(
                          [
                            [rec.priority === 'high', () => 'default'],
                            [rec.priority === 'medium', () => 'secondary'],
                          ],
                          () => 'outline'
                        )}
                        className="shrink-0 text-xs"
                      >
                        {rec.segment}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">{rec.action}</p>
                      </div>
                      <Badge variant="outline" className="shrink-0 text-xs">
                        {rec.count === '--' ? '--' : plural(Number(rec.count), 'contato')}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Segment Criteria Details */}
          <Card>
            <CardHeader>
              <CardTitle>Critérios de Segmentação</CardTitle>
              <CardDescription>
                Como os contatos são automaticamente classificados pelo nível do score
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {segments.map((segment) => (
                  <div key={segment.id} className="space-y-2 rounded-lg border p-3">
                    <div className="flex items-center gap-2">
                      <segment.icon className={cn('h-4 w-4', segment.color)} />
                      <span className="text-sm font-medium">{segment.name}</span>
                    </div>
                    <ul className="space-y-1">
                      {segment.criteria.map((c, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2 text-xs text-muted-foreground"
                        >
                          <span className="h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
