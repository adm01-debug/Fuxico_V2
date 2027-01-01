import { useState, memo } from 'react';
import { plural } from '@/lib/br-formats';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Plus,
  Play,
  Pause,
  Trophy,
  Trash2,
  Loader2,
  FlaskConical,
  Mail,
  Target,
  BarChart3,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { useABTests, useABSegmentPreview } from '@/hooks/use-ab-tests';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { ABTestResultsDialog } from './ABTestResultsDialog';
import { ConfirmDialog } from './ConfirmDialog';
import { pickFirst } from '@/lib/variant';

function SegmentPreviewLine({
  minScore,
  lastOpenDays,
  enabled,
}: {
  minScore: number;
  lastOpenDays: number;
  enabled: boolean;
}) {
  const debouncedMinScore = useDebouncedValue(minScore, 400);
  const debouncedLastOpenDays = useDebouncedValue(lastOpenDays, 400);

  const { data, isLoading, isError } = useABSegmentPreview(
    {
      ...(debouncedMinScore > 0 ? { min_score: debouncedMinScore } : {}),
      ...(debouncedLastOpenDays > 0 ? { last_open_days: debouncedLastOpenDays } : {}),
    },
    enabled
  );

  const total = data?.length ?? 0;

  let message = `${total} ${plural(total, 'contato elegível', 'contatos elegíveis')} hoje. O disparo envia para no máximo 200 por rodada.`;
  if (isLoading) message = 'Calculando o público elegível...';
  else if (isError) message = 'Não foi possível calcular o público agora.';
  else if (total === 0)
    message = 'Nenhum contato atende a estes critérios — o disparo será ignorado.';

  return (
    <p
      className="flex items-start gap-2 text-xs text-muted-foreground"
      data-testid="ab-segment-preview"
    >
      <Users className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function ABTestingTabBase() {
  const {
    tests = [],
    isLoading,
    error: testsError,
    refetch: refetchTests,
    createTest,
    startTest,
    pauseTest,
    completeTest,
    deleteTest,
  } = useABTests();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [resultsTestId, setResultsTestId] = useState<string | null>(null);
  const [testToDelete, setTestToDelete] = useState<(typeof tests)[0] | null>(null);
  const resultsTest = tests.find((t) => t.id === resultsTestId) ?? null;
  const [newTest, setNewTest] = useState({
    name: '',
    variant_a_subject: '',
    variant_b_subject: '',
    variant_a_body: '',
    variant_b_body: '',
    recipient_email: '',
    min_score: 0,
    last_open_days: 0,
    min_sample_size: 30,
    auto_promote: true,
  });

  const handleCreateTest = async () => {
    if (!newTest.name || !newTest.variant_a_subject || !newTest.variant_b_subject) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    await createTest.mutateAsync({
      name: newTest.name,
      variant_a_subject: newTest.variant_a_subject,
      variant_b_subject: newTest.variant_b_subject,
      variant_a_body: newTest.variant_a_body || undefined,
      variant_b_body: newTest.variant_b_body || undefined,
      recipient_email: newTest.recipient_email || undefined,
      min_sample_size: newTest.min_sample_size,
      auto_promote: newTest.auto_promote,
      segment_filters: {
        ...(newTest.min_score > 0 ? { min_score: newTest.min_score } : {}),
        ...(newTest.last_open_days > 0 ? { last_open_days: newTest.last_open_days } : {}),
      },
    });
    setNewTest({
      name: '',
      variant_a_subject: '',
      variant_b_subject: '',
      variant_a_body: '',
      variant_b_body: '',
      recipient_email: '',
      min_score: 0,
      last_open_days: 0,
      min_sample_size: 30,
      auto_promote: true,
    });
    setIsCreateOpen(false);
  };

  const calculateOpenRate = (opens: number, sends: number) => {
    if (sends === 0) return 0;
    return Math.round((opens / sends) * 100);
  };

  const calculateClickRate = (clicks: number, opens: number) => {
    if (opens === 0) return 0;
    return Math.round((clicks / opens) * 100);
  };

  const getWinnerVariant = (test: (typeof tests)[0]) => {
    const rateA = calculateOpenRate(test.variant_a_opens, test.variant_a_sends);
    const rateB = calculateOpenRate(test.variant_b_opens, test.variant_b_sends);

    if (test.variant_a_sends < 10 && test.variant_b_sends < 10) return null;
    if (rateA > rateB) return 'A';
    if (rateB > rateA) return 'B';
    return null;
  };

  const statusLabels: Record<
    string,
    { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }
  > = {
    draft: { label: 'Rascunho', variant: 'secondary' },
    running: { label: 'Em Execução', variant: 'default' },
    paused: { label: 'Pausado', variant: 'outline' },
    completed: { label: 'Concluído', variant: 'secondary' },
  };

  if (testsError) {
    return (
      <div role="region" aria-label="ABTestingTab" className="space-y-6">
        <ErrorState
          title="Não foi possível carregar os testes A/B"
          description="Verifique a conexão e tente de novo."
          onRetry={() => void refetchTests()}
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div role="region" aria-label="ABTestingTab" className="space-y-6">
        <Card role="article">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card role="article">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5" />
                Testes A/B
              </CardTitle>
              <CardDescription>
                Compare diferentes assuntos de email para otimizar taxas de abertura
              </CardDescription>
            </div>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Teste
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Criar Teste A/B</DialogTitle>
                  <DialogDescription>
                    Configure dois assuntos diferentes para testar qual tem melhor desempenho
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="ab-name">Nome do Teste</Label>
                    <Input
                      id="ab-name"
                      placeholder="Ex: Teste Promoção Black Friday"
                      value={newTest.name}
                      onChange={(e) => setNewTest((prev) => ({ ...prev, name: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ab-variant-a-subject" className="flex items-center gap-2">
                      <Badge variant="info">A</Badge>
                      Variante A - Assunto
                    </Label>
                    <Input
                      id="ab-variant-a-subject"
                      placeholder="Ex: 🔥 Oferta Imperdível - 50% OFF"
                      value={newTest.variant_a_subject}
                      onChange={(e) =>
                        setNewTest((prev) => ({ ...prev, variant_a_subject: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ab-variant-b-subject" className="flex items-center gap-2">
                      <Badge variant="info">B</Badge>
                      Variante B - Assunto
                    </Label>
                    <Input
                      id="ab-variant-b-subject"
                      placeholder="Ex: Só hoje: Metade do preço em tudo!"
                      value={newTest.variant_b_subject}
                      onChange={(e) =>
                        setNewTest((prev) => ({ ...prev, variant_b_subject: e.target.value }))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="ab-variant-a-body">Corpo A (opcional)</Label>
                      <Textarea
                        id="ab-variant-a-body"
                        rows={3}
                        placeholder="HTML/texto da variante A"
                        value={newTest.variant_a_body}
                        onChange={(e) =>
                          setNewTest((prev) => ({ ...prev, variant_a_body: e.target.value }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ab-variant-b-body">Corpo B (opcional)</Label>
                      <Textarea
                        id="ab-variant-b-body"
                        rows={3}
                        placeholder="HTML/texto da variante B"
                        value={newTest.variant_b_body}
                        onChange={(e) =>
                          setNewTest((prev) => ({ ...prev, variant_b_body: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2 rounded-lg border p-3">
                    <Label className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Segmentação comportamental (opcional)
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label
                          htmlFor="ab-min-score"
                          className="text-xs text-muted-foreground"
                        >
                          Pontuação mínima (0–100)
                        </Label>
                        <Input
                          id="ab-min-score"
                          type="number"
                          min={0}
                          max={100}
                          value={newTest.min_score}
                          onChange={(e) =>
                            setNewTest((prev) => ({ ...prev, min_score: Number(e.target.value) }))
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label
                          htmlFor="ab-last-open-days"
                          className="text-xs text-muted-foreground"
                        >
                          Abriu nos últimos (dias)
                        </Label>
                        <Input
                          id="ab-last-open-days"
                          type="number"
                          min={0}
                          max={365}
                          value={newTest.last_open_days}
                          onChange={(e) =>
                            setNewTest((prev) => ({
                              ...prev,
                              last_open_days: Number(e.target.value),
                            }))
                          }
                        />
                      </div>
                    </div>
                    <SegmentPreviewLine
                      minScore={newTest.min_score}
                      lastOpenDays={newTest.last_open_days}
                      enabled={isCreateOpen}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="ab-min-sample-size">Amostra mínima por variante</Label>
                      <Input
                        id="ab-min-sample-size"
                        type="number"
                        min={10}
                        max={10000}
                        value={newTest.min_sample_size}
                        onChange={(e) =>
                          setNewTest((prev) => ({
                            ...prev,
                            min_sample_size: Number(e.target.value),
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ab-auto-promote">Promover vencedor automaticamente</Label>
                      <div className="flex h-10 items-center gap-2">
                        <Switch
                          id="ab-auto-promote"
                          checked={newTest.auto_promote}
                          onCheckedChange={(v) =>
                            setNewTest((prev) => ({ ...prev, auto_promote: v }))
                          }
                        />
                        <span className="text-xs text-muted-foreground">
                          Z-test 95% de confiança
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ab-recipient-email" className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email de Teste (opcional)
                    </Label>
                    <Input
                      id="ab-recipient-email"
                      placeholder="teste@exemplo.com"
                      value={newTest.recipient_email}
                      onChange={(e) =>
                        setNewTest((prev) => ({ ...prev, recipient_email: e.target.value }))
                      }
                    />
                  </div>

                  <Button
                    onClick={handleCreateTest}
                    className="w-full"
                    disabled={createTest.isPending}
                  >
                    {createTest.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="mr-2 h-4 w-4" />
                    )}
                    Criar Teste
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {!tests || tests.length === 0 ? (
            <EmptyState
              type="abtesting"
              title="Nenhum teste A/B criado"
              description="Compare diferentes assuntos de e-mail para descobrir qual tem melhor desempenho e otimize suas taxas de abertura."
              action={
                <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Criar Primeiro Teste
                </Button>
              }
            />
          ) : (
            tests.map((test) => {
              const openRateA = calculateOpenRate(test.variant_a_opens, test.variant_a_sends);
              const openRateB = calculateOpenRate(test.variant_b_opens, test.variant_b_sends);
              const clickRateA = calculateClickRate(test.variant_a_clicks, test.variant_a_opens);
              const clickRateB = calculateClickRate(test.variant_b_clicks, test.variant_b_opens);
              const suggestedWinner = getWinnerVariant(test);

              return (
                <Card
                  key={test.id}
                  className={test.status === 'running' ? 'border-primary/50' : ''}
                >
                  <CardContent className="p-6">
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <h4 className="line-clamp-2 text-lg font-semibold" title={test.name}>
                            {test.name}
                          </h4>
                          <Badge
                            variant={statusLabels[test.status]?.variant || 'secondary'}
                            className="shrink-0 whitespace-nowrap"
                          >
                            {statusLabels[test.status]?.label}
                          </Badge>
                          {test.winner && (
                            <Badge variant="warning">
                              <Trophy className="mr-1 h-4 w-4" />
                              Vencedor: {test.winner}
                            </Badge>
                          )}
                        </div>
                        {test.recipient_email && (
                          <p className="text-xs text-muted-foreground">
                            Testando com: {test.recipient_email}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {test.status === 'draft' && (
                          <Button size="sm" onClick={() => startTest.mutate(test.id)}>
                            <Play className="mr-1 h-4 w-4" />
                            Iniciar
                          </Button>
                        )}
                        {test.status === 'running' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => pauseTest.mutate(test.id)}
                            >
                              <Pause className="mr-1 h-4 w-4" />
                              Pausar
                            </Button>
                            {suggestedWinner && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  completeTest.mutate({ id: test.id, winner: suggestedWinner })
                                }
                              >
                                <Trophy className="mr-1 h-4 w-4" />
                                Finalizar
                              </Button>
                            )}
                          </>
                        )}
                        {test.status === 'paused' && (
                          <Button size="sm" onClick={() => startTest.mutate(test.id)}>
                            <Play className="mr-1 h-4 w-4" />
                            Retomar
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          aria-label={`Ver resultados estatísticos de ${test.name}`}
                          onClick={() => setResultsTestId(test.id)}
                          title="Ver resultados estatísticos"
                        >
                          <BarChart3 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`Excluir ${test.name}`}
                          onClick={() => setTestToDelete(test)}
                          disabled={deleteTest.isPending}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>

                    {/* Variantes comparison */}
                    <div className="grid gap-4 md:grid-cols-2">
                      {/* Variant A */}
                      <div
                        className={`rounded-lg border-2 p-4 ${pickFirst(
                          [
                            [test.winner === 'A', 'border-success bg-success/5'],
                            [
                              suggestedWinner === 'A' && !test.winner,
                              'border-info/30/50 bg-info/10/5',
                            ],
                          ],
                          'border-border bg-muted/30'
                        )}`}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <Badge variant="info">Variante A</Badge>
                          {test.winner === 'A' && (
                            <Trophy className="h-4 w-4 text-warning-strong" />
                          )}
                        </div>
                        <p className="mb-3 line-clamp-2 text-sm font-medium">
                          "{test.variant_a_subject}"
                        </p>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span>Envios: {test.variant_a_sends}</span>
                            <span>Aberturas: {test.variant_a_opens}</span>
                          </div>
                          <Progress
                            value={openRateA}
                            aria-label="Taxa de abertura da variante A"
                            className="h-2"
                          />
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Taxa de abertura: {openRateA}%</span>
                            <span>Cliques: {clickRateA}%</span>
                          </div>
                        </div>
                      </div>

                      {/* Variant B */}
                      <div
                        className={`rounded-lg border-2 p-4 ${pickFirst(
                          [
                            [test.winner === 'B', 'border-success bg-success/5'],
                            [
                              suggestedWinner === 'B' && !test.winner,
                              'border-accent/50 bg-accent/5',
                            ],
                          ],
                          'border-border bg-muted/30'
                        )}`}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <Badge variant="info">Variante B</Badge>
                          {test.winner === 'B' && (
                            <Trophy className="h-4 w-4 text-warning-strong" />
                          )}
                        </div>
                        <p className="mb-3 line-clamp-2 text-sm font-medium">
                          "{test.variant_b_subject}"
                        </p>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span>Envios: {test.variant_b_sends}</span>
                            <span>Aberturas: {test.variant_b_opens}</span>
                          </div>
                          <Progress
                            value={openRateB}
                            aria-label="Taxa de abertura da variante B"
                            className="h-2"
                          />
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Taxa de abertura: {openRateB}%</span>
                            <span>Cliques: {clickRateB}%</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stats summary */}
                    {(test.variant_a_sends > 0 || test.variant_b_sends > 0) && (
                      <div className="mt-4 rounded-lg bg-muted/50 p-3">
                        <p className="text-center text-xs text-muted-foreground">
                          {test.status === 'running' && suggestedWinner && (
                            <>
                              Variante <strong>{suggestedWinner}</strong> está com melhor
                              desempenho ({suggestedWinner === 'A' ? openRateA : openRateB}% de
                              abertura)
                            </>
                          )}
                          {test.status === 'running' && !suggestedWinner && (
                            <>
                              Aguardando mais dados para determinar vencedor (mínimo 10 envios por
                              variante)
                            </>
                          )}
                          {test.status === 'completed' && test.winner && (
                            <>
                              Teste concluído! Variante <strong>{test.winner}</strong> foi a
                              vencedora
                            </>
                          )}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* How it works */}
      <Card role="article">
        <CardHeader>
          <CardTitle>Como funciona o Teste A/B</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 text-sm md:grid-cols-4">
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="mb-2 text-2xl">1️⃣</div>
              <p className="font-medium">Crie o teste</p>
              <p className="text-xs text-muted-foreground">Defina dois assuntos diferentes</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="mb-2 text-2xl">2️⃣</div>
              <p className="font-medium">Envie emails</p>
              <p className="text-xs text-muted-foreground">Use os assuntos alternadamente</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="mb-2 text-2xl">3️⃣</div>
              <p className="font-medium">Acompanhe</p>
              <p className="text-xs text-muted-foreground">Monitore as métricas em tempo real</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="mb-2 text-2xl">4️⃣</div>
              <p className="font-medium">Finalize</p>
              <p className="text-xs text-muted-foreground">Escolha o vencedor com base nos dados</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <ABTestResultsDialog
        test={resultsTest as never}
        open={!!resultsTestId}
        onOpenChange={(o) => !o && setResultsTestId(null)}
      />
      <ConfirmDialog
        open={!!testToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteTest.isPending) setTestToDelete(null);
        }}
        title={`Excluir o teste “${testToDelete?.name ?? ''}”?`}
        description="O teste e o histórico de resultados dele são apagados. Não dá para desfazer."
        confirmLabel="Excluir teste"
        onConfirm={() => {
          if (!testToDelete) return;
          const id = testToDelete.id;
          setTestToDelete(null);
          deleteTest.mutate(id);
        }}
        isLoading={deleteTest.isPending}
      />
    </div>
  );
}

export const ABTestingTab = memo(ABTestingTabBase);
export default ABTestingTab;
