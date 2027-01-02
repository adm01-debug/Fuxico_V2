// =============================================================================
// FUXICO - AI Subject Optimizer Tab
// =============================================================================

import { useId, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Brain, Sparkles, Clock, Copy, Lightbulb, Loader2, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { matchFirst, thresholdVariant } from '@/lib/variant';
import { EmptyState } from '@/components/ui/empty-state';

const parseOpenRateScore = (value: unknown): number => {
  const raw = typeof value === 'number' ? String(value) : typeof value === 'string' ? value : '';
  const percent = raw.match(/(\d+(?:[.,]\d+)?)/);
  if (!percent) return 60;
  const points = Number(percent[1].replace(',', '.'));
  if (!Number.isFinite(points)) return 60;
  return Math.max(1, Math.min(100, Math.round(60 + points)));
};

interface Suggestion {
  subject: string;
  score: number;
  reason: string;
  emoji?: string;
  bestTime?: string;
}

export default function AISubjectOptimizerTab() {
  const subjectId = useId();
  const contextId = useId();
  const audienceId = useId();
  const toneId = useId();
  const [originalSubject, setOriginalSubject] = useState('');
  const [context, setContext] = useState('');
  const [audience, setAudience] = useState('general');
  const [tone, setTone] = useState('professional');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [bestTimes, setBestTimes] = useState<{ hour: string; score: number }[]>([]);
  const [failed, setFailed] = useState(false);

  const generateSuggestions = async () => {
    if (!originalSubject.trim()) {
      toast.error('Digite um assunto para otimizar');
      return;
    }

    setLoading(true);
    setFailed(false);
    try {
      const { data, error } = await supabase.functions.invoke('suggest-subject', {
        body: {
          context: [originalSubject, context].filter((v) => v && v.trim()).join('\n'),
          recipientType: audience,
          tone,
          language: 'pt-BR',
        },
      });

      if (error) throw error;

      const raw: unknown[] = Array.isArray(data?.suggestions) ? data.suggestions : [];
      const aiSuggestions: Suggestion[] = raw
        .map((item) => item as { subject?: unknown; reason?: unknown; estimatedOpenRate?: unknown })
        .filter(
          (s) =>
            typeof s?.subject === 'string' &&
            s.subject.trim().length > 0 &&
            s.subject.trim() !== 'Não foi possível gerar sugestões'
        )
        .map((s) => ({
          subject: String(s.subject),
          score: parseOpenRateScore(s.estimatedOpenRate),
          reason: typeof s.reason === 'string' ? s.reason : '',
        }));
      if (aiSuggestions.length === 0) {
        throw new Error('Resposta sem sugestões');
      }
      setSuggestions(aiSuggestions);
      setBestTimes([]);
      setFailed(false);

      toast.success('Sugestões geradas com sucesso!');
    } catch {
      setSuggestions([]);
      setBestTimes([]);
      setFailed(true);
      toast.error('Não foi possível gerar as sugestões. Tente de novo em instantes.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Assunto copiado!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 p-2">
          <Brain className="h-6 w-6 text-accent-strong" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Otimizador de Assuntos com IA</h2>
          <p className="text-sm text-muted-foreground">
            Melhore suas taxas de abertura com sugestões inteligentes
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Input Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wand2 className="h-4 w-4" />
              Configuração
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={subjectId}>Assunto Original</Label>
              <Input
                id={subjectId}
                placeholder="Ex: Proposta Comercial Q1 2026"
                value={originalSubject}
                onChange={(e) => setOriginalSubject(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={contextId}>Contexto (opcional)</Label>
              <Textarea
                id={contextId}
                placeholder="Descreva o conteúdo do email..."
                value={context}
                onChange={(e) => setContext(e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor={audienceId}>Audiência</Label>
                <Select value={audience} onValueChange={setAudience}>
                  <SelectTrigger id={audienceId}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">Geral</SelectItem>
                    <SelectItem value="b2b">B2B</SelectItem>
                    <SelectItem value="b2c">B2C</SelectItem>
                    <SelectItem value="internal">Interno</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={toneId}>Tom</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger id={toneId}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Profissional</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="urgent">Urgente</SelectItem>
                    <SelectItem value="friendly">Amigável</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              className="w-full gap-2"
              onClick={generateSuggestions}
              disabled={loading || !originalSubject.trim()}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analisando...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Gerar Sugestões
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Suggestions */}
        <div className="space-y-4 lg:col-span-3">
          <AnimatePresence mode="wait">
            {suggestions.length > 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                {suggestions.map((suggestion, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card className="transition-shadow hover:shadow-md">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="shrink-0 text-2xl">{suggestion.emoji}</div>
                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex items-center gap-2">
                              <span className="text-sm font-semibold">Sugestão {i + 1}</span>
                              <Badge
                                variant={thresholdVariant(
                                  suggestion.score,
                                  [
                                    [85, 'default' as const],
                                    [75, 'secondary' as const],
                                  ],
                                  'outline' as const
                                )}
                                className="text-xs"
                              >
                                Pontuação: {suggestion.score}/100
                              </Badge>
                            </div>
                            <p className="mb-2 break-words text-base font-medium">
                              {suggestion.subject}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Lightbulb className="h-4 w-4" />
                                {suggestion.reason}
                              </span>
                            </div>
                            {suggestion.bestTime && (
                              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-4 w-4" />
                                Melhor horário: {suggestion.bestTime}
                              </div>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Copiar assunto sugerido"
                            onClick={() => copyToClipboard(suggestion.subject)}
                            className="shrink-0"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Score Bar */}
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                          <motion.div
                            className={cn(
                              'h-full rounded-full',
                              thresholdVariant(
                                suggestion.score,
                                [
                                  [85, 'bg-success text-success-foreground'],
                                  [75, 'bg-warning text-warning-foreground'],
                                ],
                                'bg-warning text-warning-foreground'
                              )
                            )}
                            initial={{ width: 0 }}
                            animate={{ width: `${suggestion.score}%` }}
                            transition={{ delay: i * 0.1 + 0.3, duration: 0.5 }}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            ) : failed ? (
              <EmptyState
                type="analytics"
                size="sm"
                title="A IA não respondeu"
                description="Não foi possível gerar as sugestões. Tente de novo em instantes."
                action={
                  <Button variant="outline" onClick={() => generateSuggestions()} disabled={loading}>
                    {loading ? 'Tentando…' : 'Tentar de novo'}
                  </Button>
                }
              />
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <Brain className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-1 font-semibold">Otimize seus assuntos</h3>
                  <p className="text-sm text-muted-foreground">
                    Digite um assunto e clique em "Gerar Sugestões" para receber recomendações
                    baseadas em IA
                  </p>
                </CardContent>
              </Card>
            )}
          </AnimatePresence>

          {/* Best Send Times */}
          {bestTimes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Melhores Horários para Envio
                </CardTitle>
                <CardDescription>Horários informados pela IA para este envio</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bestTimes.map((time, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="w-28 shrink-0 font-mono text-sm">{time.hour}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <motion.div
                          className={cn(
                            'h-full rounded-full',
                            matchFirst(
                              [
                                [time.score >= 85, () => 'bg-success text-success-foreground'],
                                [time.score >= 70, () => 'bg-warning text-warning-foreground'],
                              ],
                              () => 'bg-warning text-warning-foreground'
                            )
                          )}
                          initial={{ width: 0 }}
                          animate={{ width: `${time.score}%` }}
                          transition={{ delay: i * 0.1, duration: 0.5 }}
                        />
                      </div>
                      <span className="w-10 text-right text-sm font-medium">{time.score}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
