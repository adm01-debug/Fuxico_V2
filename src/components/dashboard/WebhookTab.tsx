// =============================================================================
// FUXICO - Webhook Configuration Tab
// =============================================================================

import { useState, useEffect } from 'react';
import { plural } from '@/lib/br-formats';
import {
  useWebhookConfig,
  useWebhookLogs,
  useSaveWebhookConfig,
  useTestWebhook,
  useReplayFailedWebhooks,
} from '@/hooks/use-webhook';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { Loader2, Send, CheckCircle, XCircle, Webhook, Clock, RefreshCw } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { log } from '@/lib/logger';
import { matchFirst } from '@/lib/variant';

const AVAILABLE_EVENTS = [
  {
    id: 'email_open',
    label: 'Email Aberto',
    description: 'Quando um email é aberto pelo destinatário',
  },
  { id: 'link_click', label: 'Link Clicado', description: 'Quando um link rastreado é clicado' },
  { id: 'bounce', label: 'Bounce', description: 'Quando um email retorna como não entregue' },
  {
    id: 'document_view',
    label: 'Documento Visualizado',
    description: 'Quando um documento é aberto',
  },
  {
    id: 'document_download',
    label: 'Documento Baixado',
    description: 'Quando um documento é baixado',
  },
];

export default function WebhookTab() {
  const {
    data: config,
    isLoading: configLoading,
    isError: configError,
    refetch: refetchConfig,
  } = useWebhookConfig();
  const {
    data: logs,
    isLoading: logsLoading,
    isError: logsError,
    refetch: refetchLogs,
  } = useWebhookLogs(50);
  const saveConfig = useSaveWebhookConfig();
  const testWebhook = useTestWebhook();
  const replayFailed = useReplayFailedWebhooks();

  const [url, setUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [events, setEvents] = useState<string[]>(['email_open', 'link_click', 'bounce']);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (config) {
      setUrl(config.url || '');
      setSecret(config.secret || '');
      setEvents(config.events || ['email_open', 'link_click', 'bounce']);
      setIsActive(config.is_active ?? true);
    }
  }, [config]);

  const handleEventToggle = (eventId: string, checked: boolean) => {
    if (checked) {
      setEvents((prev) => [...prev, eventId]);
    } else {
      setEvents((prev) => prev.filter((e) => e !== eventId));
    }
  };

  const handleSave = async () => {
    if (!url) {
      toast.error('URL obrigatória', { description: 'Informe a URL do webhook' });
      return;
    }

    try {
      await saveConfig.mutateAsync({
        url,
        secret: secret || undefined,
        events,
        is_active: isActive,
      });
      toast.success('Configuração salva', { description: 'Webhook configurado com sucesso' });
    } catch (error) {
      log.error('WebhookTab: falha ao salvar configuração', error);
      toast.error('Erro ao salvar', { description: 'Não foi possível salvar a configuração' });
    }
  };

  const handleTest = async () => {
    if (!url) {
      toast.error('URL obrigatória', { description: 'Informe a URL do webhook para testar' });
      return;
    }

    try {
      await testWebhook.mutateAsync(url);
      toast.success('Teste enviado', { description: 'Requisição de teste enviada para o webhook' });
      setTimeout(() => refetchLogs(), 2000);
    } catch (error) {
      log.error('WebhookTab: falha no teste de webhook', error);
      toast.error('Erro no teste', { description: 'Falha ao enviar requisição de teste' });
    }
  };

  const handleReplay = async () => {
    if (!config?.id) {
      toast.error('Webhook não configurado', {
        description: 'Salve a configuração antes de reenviar falhas',
      });
      return;
    }

    try {
      const result = await replayFailed.mutateAsync({ webhookId: config.id });
      toast.success(result.enqueued > 0 ? 'Falhas reenfileiradas' : 'Nada para reenviar', {
        description:
          result.enqueued > 0
            ? `${result.enqueued} ${plural(result.enqueued, 'envio', 'envios')} na fila. O reenvio roda a cada 2 minutos.`
            : 'Nenhuma falha nas últimas 24h para reenviar.',
      });
      refetchLogs();
    } catch (error) {
      log.error('WebhookTab: falha ao reenfileirar webhooks', error);
      toast.error('Erro ao reenviar', {
        description:
          error instanceof Error
            ? error.message
            : 'N\u00e3o foi poss\u00edvel reenfileirar as falhas',
      });
    }
  };

  if (configLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (configError) {
    return (
      <Card role="article">
        <CardContent>
          <ErrorState
            title="Não foi possível carregar a configuração do webhook"
            description="Verifique a conexão e tente de novo."
            onRetry={() => void refetchConfig()}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div role="region" aria-label="WebhookTab" className="space-y-6">
      {/* Configuration Card */}
      <Card role="article">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Webhook className="h-5 w-5 text-primary" />
            <CardTitle>Configuração de Webhook</CardTitle>
          </div>
          <CardDescription>
            Configure um endpoint para receber notificações em tempo real sobre eventos de
            rastreamento.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* URL Input */}
          <div className="space-y-2">
            <Label htmlFor="webhook-url">URL do Webhook</Label>
            <Input
              id="webhook-url"
              type="url"
              placeholder="https://seu-sistema.com/api/webhook"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Endpoint que receberá as notificações via POST
            </p>
          </div>

          {/* Secret Input */}
          <div className="space-y-2">
            <Label htmlFor="webhook-secret">Secret (opcional)</Label>
            <Input
              id="webhook-secret"
              type="password"
              placeholder="Chave secreta para validação"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Será enviado no header X-Webhook-Secret para validação
            </p>
          </div>

          <Separator />

          {/* Events Selection */}
          <div className="space-y-4">
            <Label>Eventos para notificar</Label>
            <div role="region" aria-label="WebhookTab" className="grid gap-3">
              {AVAILABLE_EVENTS.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start space-x-3 rounded-lg border bg-card p-3 transition-colors hover:bg-muted"
                >
                  <Checkbox
                    id={event.id}
                    checked={events.includes(event.id)}
                    onCheckedChange={(checked) => handleEventToggle(event.id, checked as boolean)}
                  />
                  <div className="space-y-1">
                    <Label htmlFor={event.id} className="cursor-pointer font-medium">
                      {event.label}
                    </Label>
                    <p className="text-xs text-muted-foreground">{event.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Active Toggle */}
          <div className="flex items-center justify-between rounded-lg border bg-card p-4">
            <div className="space-y-1">
              <Label htmlFor="webhook-active" className="font-medium">
                Webhook ativo
              </Label>
              <p className="text-xs text-muted-foreground">
                Desative para pausar o envio de notificações
              </p>
            </div>
            <Switch id="webhook-active" checked={isActive} onCheckedChange={setIsActive} />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button onClick={handleSave} disabled={saveConfig.isPending} className="flex-1">
              {saveConfig.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Salvar Configuração
            </Button>
            <Button variant="outline" onClick={handleTest} disabled={testWebhook.isPending || !url}>
              {testWebhook.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Testar Conexão
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logs Card */}
      <Card role="article">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <CardTitle>Histórico de Envios</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleReplay}
                disabled={replayFailed.isPending || !config?.id}
              >
                {replayFailed.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                Reenviar falhos
              </Button>
              <Button variant="ghost" size="sm" onClick={() => refetchLogs()}>
                Atualizar
              </Button>
            </div>
          </div>
          <CardDescription>Últimos 50 webhooks enviados e seus status</CardDescription>
        </CardHeader>
        <CardContent>
          {matchFirst(
            [
              [
                logsLoading,
                () => (
                  <div className="flex h-32 items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ),
              ],
              [
                logsError,
                () => (
                  <ErrorState
                    title="Não foi possível carregar o histórico de envios"
                    description="Verifique a conexão e tente de novo."
                    onRetry={() => void refetchLogs()}
                    className="py-6"
                  />
                ),
              ],
              [
                !logs || logs.length === 0,
                () => (
                  <EmptyState
                    type="webhooks"
                    title="Nenhum webhook enviado ainda"
                    description="Configure um webhook e teste a conexão para ver os logs aqui."
                    size="sm"
                  />
                ),
              ],
            ],
            () => (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Evento</TableHead>
                    <TableHead className="hidden md:table-cell">Código HTTP</TableHead>
                    <TableHead>Data/Hora</TableHead>
                    <TableHead className="hidden md:table-cell">Erro</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(logs ?? []).map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        {log.success ? (
                          <Badge variant="success">
                            <CheckCircle className="mr-1 h-4 w-4" />
                            Sucesso
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="mr-1 h-4 w-4" />
                            Falhou
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.event_type}</Badge>
                        {log.error && (
                          <p
                            className="mt-1 max-w-[150px] truncate text-xs text-muted-foreground md:hidden"
                            title={log.error}
                          >
                            {log.error}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {log.response_status ? (
                          <code className="rounded bg-muted px-2 py-1 text-sm">
                            {log.response_status}
                          </code>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {format(new Date(log.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      </TableCell>
                      <TableCell className="hidden max-w-xs truncate text-xs text-muted-foreground md:table-cell">
                        {log.error || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
