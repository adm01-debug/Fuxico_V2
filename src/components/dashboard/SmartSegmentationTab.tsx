// =============================================================================
// FUXICO - Smart Contact Segmentation Tab
// =============================================================================

import { useCallback, useMemo, useState } from 'react';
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
  Download,
  Eye,
  MousePointerClick,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { matchFirst } from '@/lib/variant';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { EmptyState } from '@/components/ui/empty-state';
import { TableSkeleton } from '@/components/ui/skeletons';
import { toast } from '@/hooks/use-toast';
import {
  useContactScores,
  useRecalculateScores,
  type ContactScore,
} from '@/hooks/use-lead-scoring';

interface Segment {
  id: string;
  name: string;
  description: string;
  icon: typeof Users;
  color: string;
  bgColor: string;
  count: number;
  percentage: number;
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

/** Media de aberturas/cliques por e-mail enviado. Sem enviados, nao ha taxa. */
function rate(numerator: number, sent: number): number | null {
  if (sent <= 0) return null;
  return Math.round((numerator / sent) * 1000) / 10;
}

function pct(count: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((count / total) * 100);
}

function formatRate(value: number | null): string {
  return value === null ? '—' : `${value}%`;
}

/** Escapa aspas e embrulha em quotes para CSV. */
function csvCell(value: string | number | null): string {
  const text = String(value ?? '').replace(/"/g, '""');
  return `"${text}"`;
}

export default function SmartSegmentationTab() {
  const { data: contacts, isLoading, isError, refetch } = useContactScores();
  const recalculate = useRecalculateScores();
  const [isExporting, setIsExporting] = useState(false);

  const rows = useMemo<ContactScore[]>(() => contacts ?? [], [contacts]);

  /** Contagem e taxas reais por nivel de score. Nada e estimado. */
  const byLevel = useMemo(() => {
    const acc = new Map<
      ScoreLevel,
      { count: number; opens: number; clicks: number; sent: number; uniqueOpens: number }
    >();
    for (const level of SCORE_LEVELS) {
      acc.set(level, { count: 0, opens: 0, clicks: 0, sent: 0, uniqueOpens: 0 });
    }
    for (const row of rows) {
      const level = levelOf(row);
      if (!level) continue;
      const bucket = acc.get(level);
      if (!bucket) continue;
      bucket.count += 1;
      bucket.opens += row.total_opens ?? 0;
      bucket.clicks += row.total_clicks ?? 0;
      bucket.sent += row.total_emails_sent ?? 0;
      bucket.uniqueOpens += row.unique_opens ?? 0;
    }
    return acc;
  }, [rows]);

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
        percentage: pct(bucket.count, totalContacts),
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
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        criteria: ['Score "hot"', 'Engajamento alto', 'Interação recente'],
      }),
      build({
        id: 'warm',
        level: 'warm',
        name: 'Interessados (Warm)',
        description: 'Contatos com engajamento moderado, potencial para conversão',
        icon: TrendingUp,
        color: 'text-amber-500',
        bgColor: 'bg-amber-500/10',
        criteria: ['Score "warm"', 'Engajamento moderado', 'Interação parcial'],
      }),
      build({
        id: 'cool',
        level: 'cool',
        name: 'Frios (Cool)',
        description: 'Contatos com baixo engajamento, precisam de reengajamento',
        icon: Snowflake,
        color: 'text-blue-500',
        bgColor: 'bg-blue-500/10',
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
  }, [byLevel, totalContacts]);

  const pieData = useMemo(
    () =>
      segments
        .filter((s) => s.count > 0)
        .map((s) => ({
          name: s.name.split(' ')[0],
          value: s.count,
          color: matchFirst(
            [
              [s.id === 'hot', () => '#ef4444'],
              [s.id === 'warm', () => '#f59e0b'],
              [s.id === 'cool', () => '#3b82f6'],
            ],
            () => '#6b7280'
          ),
        })),
    [segments]
  );

  /** Recomendacoes sao acoes, sem promessa percentual: nao ha medicao que as sustente. */
  const recommendations = useMemo(() => {
    const find = (id: string) => segments.find((s) => s.id === id);
    return [
      {
        segment: 'Engajados',
        count: find('hot')?.count ?? 0,
        action: 'Envie conteúdo exclusivo e ofertas premium',
        priority: 'high',
      },
      {
        segment: 'Interessados',
        count: find('warm')?.count ?? 0,
        action: 'Crie sequência de nurturing com conteúdo educativo',
        priority: 'high',
      },
      {
        segment: 'Frios',
        count: find('cool')?.count ?? 0,
        action: 'Campanha de reengajamento com assunto personalizado',
        priority: 'medium',
      },
      {
        segment: 'Inativos',
        count: find('cold')?.count ?? 0,
        action: 'Campanha de reconfirmação ou limpeza de lista',
        priority: 'low',
      },
    ];
  }, [segments]);

  const handleRecalculate = useCallback(async () => {
    try {
      const processed = await recalculate.mutateAsync();
      toast({
        title: 'Segmentação recalculada',
        description: `${processed} contato(s) reclassificado(s) com base nos eventos registrados.`,
      });
    } catch (error) {
      toast({
        title: 'Não foi possível recalcular',
        description: error instanceof Error ? error.message : 'Tente novamente em instantes.',
        variant: 'destructive',
      });
    }
  }, [recalculate]);

  /**
   * Exporta apenas dados de score/engajamento. O e-mail nao entra no CSV:
   * a regra do ecossistema (6151) proibe expor dado pessoal direto na tabela;
   * mascaramento exigiria visao propria, fora do escopo desta tela.
   */
  const handleExport = useCallback(() => {
    if (rows.length === 0) {
      toast({ title: 'Nada para exportar', description: 'Não há contatos classificados ainda.' });
      return;
    }
    setIsExporting(true);
    try {
      const header = ['Nivel', 'Score de engajamento', 'E-mails enviados', 'Aberturas', 'Cliques', 'Bounces', 'Ultima interacao'];
      const lines = rows.map((row) =>
        [
          csvCell(levelOf(row) ?? 'sem classificacao'),
          csvCell(row.engagement_score ?? 0),
          csvCell(row.total_emails_sent ?? 0),
          csvCell(row.total_opens ?? 0),
          csvCell(row.total_clicks ?? 0),
          csvCell(row.total_bounces ?? 0),
          csvCell(row.last_interaction_at ?? ''),
        ].join(',')
      );
      const csv = [header.join(','), ...lines].join('\n');
      const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `segmentacao-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({ title: 'Exportação concluída', description: `${rows.length} contato(s) exportado(s).` });
    } catch (error) {
      toast({
        title: 'Falha ao exportar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  }, [rows]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 p-2">
            <Users className="h-6 w-6 text-cyan-500" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Segmentação Inteligente</h2>
            <p className="text-sm text-muted-foreground">Carregando contatos classificados…</p>
          </div>
        </div>
        <TableSkeleton rows={6} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 p-2">
            <Users className="h-6 w-6 text-cyan-500" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Segmentação Inteligente</h2>
          </div>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <p className="text-sm text-muted-foreground">
              Não foi possível carregar os contatos classificados.
            </p>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Tentar novamente
            </Button>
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
          <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 p-2">
            <Users className="h-6 w-6 text-cyan-500" />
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
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            {totalContacts} contato(s)
          </Badge>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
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
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleExport}
            disabled={isExporting || rows.length === 0}
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Exportar
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          type="leads"
          title="Nenhum contato classificado ainda"
          description="A segmentação usa o histórico de abertura e clique dos e-mails enviados. Recalcule para classificar os contatos existentes."
          action={{ label: 'Recalcular segmentação', onClick: handleRecalculate }}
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
                      <div className={cn('rounded-lg p-1.5', segment.bgColor)}>
                        <segment.icon className={cn('h-4 w-4', segment.color)} />
                      </div>
                      <span className="text-sm font-medium">{segment.name.split(' ')[0]}</span>
                    </div>
                    <div className="text-2xl font-bold">{segment.count}</div>
                    <p className="text-xs text-muted-foreground">
                      {segment.percentage}% do total
                    </p>
                    <div className="mt-3 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Eye className="h-3 w-3" /> Abertura
                        </span>
                        <span className="font-medium">{formatRate(segment.avgOpenRate)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <MousePointerClick className="h-3 w-3" /> Cliques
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
                <CardTitle className="text-base">Distribuição dos Segmentos</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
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
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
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
                      className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50"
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
                        {rec.count} contato(s)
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
              <CardTitle className="text-base">Critérios de Segmentação</CardTitle>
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
                          className="flex items-center gap-1.5 text-xs text-muted-foreground"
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
