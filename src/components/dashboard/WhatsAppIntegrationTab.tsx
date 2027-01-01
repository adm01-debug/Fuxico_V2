// =============================================================================
// FUXICO - WhatsApp Business Integration Tab
// =============================================================================

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  MessageCircle,
  Settings,
  Zap,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Shield,
  Loader2,
  Send,
  Eye,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react';
import { useWhatsAppConfig, type WhatsAppConfig } from '@/hooks/use-whatsapp-config';
import { useWhatsAppStats } from '@/hooks/use-whatsapp-stats';
import { EmptyState } from '@/components/ui/empty-state';

export default function WhatsAppIntegrationTab() {
  const {
    config: remoteConfig,
    isLoading,
    error,
    refetch,
    updateConfig,
    isUpdating,
  } = useWhatsAppConfig();
  const [localConfig, setLocalConfig] = useState<WhatsAppConfig | null>(null);
  const { data: stats, isLoading: isLoadingStats, isError: isStatsError } = useWhatsAppStats();

  // Sync local state with remote config when it loads
  useEffect(() => {
    if (remoteConfig && !localConfig) {
      setLocalConfig(remoteConfig);
    }
  }, [remoteConfig, localConfig]);

  const config = localConfig || remoteConfig;

  const handleSave = () => {
    if (localConfig) {
      updateConfig(localConfig);
    } else {
      toast.info('Nenhuma alteração para salvar');
    }
  };

  const handleChange = (updates: Partial<WhatsAppConfig>) => {
    if (config) {
      setLocalConfig({ ...config, ...updates });
    }
  };

  if (isLoading && !localConfig) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        type="analytics"
        size="sm"
        title="Não foi possível carregar a integração do WhatsApp"
        description="Verifique a conexão e tente de novo."
        action={
          <Button variant="outline" onClick={() => refetch()}>
            Tentar de novo
          </Button>
        }
      />
    );
  }

  if (!config) {
    return (
      <EmptyState
        type="analytics"
        size="sm"
        title="Configuração do WhatsApp indisponível"
        description="Entre na sua conta para configurar a integração."
      />
    );
  }

  const automationRules = [
    {
      name: 'Acompanhamento automático',
      description: 'Enviar WhatsApp quando o e-mail não for aberto em 24h',
      enabled: config.auto_follow_up,
      icon: Zap,
    },
    {
      name: 'Horário comercial',
      description: 'Enviar apenas entre 08:00 e 18:00',
      enabled: config.business_hours_only,
      icon: Clock,
    },
    {
      name: 'Limite de Retentativas',
      description: `Máximo de ${config.max_retries} mensagens por contato`,
      enabled: true,
      icon: Shield,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-success to-success p-2">
            <MessageCircle className="h-6 w-6 text-success-strong" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Integração WhatsApp Business</h2>
            <p className="text-sm text-muted-foreground">
              Acompanhamento automático via WhatsApp quando e-mails não são abertos
            </p>
          </div>
        </div>
        <Badge variant={config.enabled ? 'default' : 'secondary'} className="gap-1">
          {config.enabled ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertTriangle className="h-4 w-4" />
          )}
          {config.enabled ? 'Ativo' : 'Inativo'}
        </Badge>
      </div>

      {(() => {
        const hasSource = !!stats?.hasMessagingSource;
        const dash = '\u2014';
        const kpis: Array<{ label: string; value: number | undefined; icon: LucideIcon }> = [
          { label: 'Enviadas', value: stats?.messagesSent, icon: Send },
          { label: 'Entregues', value: stats?.delivered, icon: Eye },
          { label: 'Lidas', value: stats?.read, icon: Eye },
          { label: 'Respondidas', value: stats?.replied, icon: MessageSquare },
        ];
        return (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((item) => {
              const Icon = item.icon;
              const display = !hasSource || item.value === undefined ? dash : String(item.value);
              return (
                <Card key={item.label}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="text-2xl font-semibold tabular-nums">
                        {isLoadingStats ? '\u2026' : isStatsError ? dash : display}
                      </p>
                    </div>
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        );
      })()}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Configuração da API
            </CardTitle>
            <CardDescription>Configure sua conexão com WhatsApp Business API</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="wa-enabled">Ativar Integração</Label>
              <Switch
                id="wa-enabled"
                checked={config.enabled}
                onCheckedChange={(checked) => handleChange({ enabled: checked })}
                disabled={isUpdating}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="wa-phone">Número de Telefone</Label>
              <Input
                id="wa-phone"
                placeholder="+55 11 99999-9999"
                value={config.phone_number || ''}
                onChange={(e) => handleChange({ phone_number: e.target.value })}
                disabled={isUpdating}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="wa-api-key">API Key</Label>
              <Input
                id="wa-api-key"
                type="password"
                placeholder="Sua chave da API WhatsApp Business"
                value={config.api_key || ''}
                onChange={(e) => handleChange({ api_key: e.target.value })}
                disabled={isUpdating}
              />
              <p className="text-xs text-muted-foreground">
                Obtenha sua API Key em business.whatsapp.com
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="wa-delay">Espera do acompanhamento (horas)</Label>
              <Select
                value={String(config.follow_up_delay)}
                onValueChange={(v) => handleChange({ follow_up_delay: Number(v) })}
                disabled={isUpdating}
              >
                <SelectTrigger id="wa-delay">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="6">6 horas</SelectItem>
                  <SelectItem value="12">12 horas</SelectItem>
                  <SelectItem value="24">24 horas</SelectItem>
                  <SelectItem value="48">48 horas</SelectItem>
                  <SelectItem value="72">72 horas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="wa-message">Mensagem de acompanhamento</Label>
              <Textarea
                id="wa-message"
                aria-describedby="wa-message-help"
                value={config.follow_up_message || ''}
                onChange={(e) => handleChange({ follow_up_message: e.target.value })}
                rows={3}
                placeholder="Use {{assunto}} para o assunto do email"
                disabled={isUpdating}
              />
              <p id="wa-message-help" className="text-xs text-muted-foreground">
                Variáveis disponíveis: {'{{nome}}'}, {'{{assunto}}'}, {'{{empresa}}'}
              </p>
            </div>

            <Button className="w-full gap-2" onClick={handleSave} disabled={isUpdating}>
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {isUpdating ? 'Salvando...' : 'Salvar configurações'}
            </Button>
          </CardContent>
        </Card>

        {/* Automation Rules */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Regras de Automação
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {automationRules.map((rule, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg border p-3">
                  <div className="rounded-lg bg-muted p-2">
                    <rule.icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{rule.name}</p>
                    <p className="text-xs text-muted-foreground">{rule.description}</p>
                  </div>
                  <Badge variant={rule.enabled ? 'default' : 'outline'} className="text-xs">
                    {rule.enabled ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Flow Diagram */}
          <Card>
            <CardHeader>
              <CardTitle>Fluxo de Automação</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { step: '1', label: 'Email enviado', desc: 'Rastreamento ativado' },
                  {
                    step: '2',
                    label: `Espera ${config.follow_up_delay}h`,
                    desc: 'Verifica se foi aberto',
                  },
                  { step: '3', label: 'Não abriu?', desc: 'Envia WhatsApp automático' },
                  { step: '4', label: 'Acompanhamento enviado', desc: 'Monitora resposta' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {item.step}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    {i < 3 && <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
