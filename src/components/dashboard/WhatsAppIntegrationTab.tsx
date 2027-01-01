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
  Send,
  Users,
  ArrowRight,
  Shield,
  Loader2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useWhatsAppConfig, type WhatsAppConfig } from '@/hooks/use-whatsapp-config';
import { useWhatsAppStats } from '@/hooks/use-whatsapp-stats';

export default function WhatsAppIntegrationTab() {
  const { config: remoteConfig, isLoading, updateConfig, isUpdating } = useWhatsAppConfig();
  const [localConfig, setLocalConfig] = useState<WhatsAppConfig | null>(null);

  // Sync local state with remote config when it loads
  useEffect(() => {
    if (remoteConfig && !localConfig) {
      setLocalConfig(remoteConfig);
    }
  }, [remoteConfig, localConfig]);

  const config = localConfig || remoteConfig;

  const {
    data: stats,
    isLoading: isLoadingStats,
    isError: isStatsError,
  } = useWhatsAppStats();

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

  // Sem dado medido o valor e "--" com "sem dado", nunca um numero inventado.
  // So um numero devolvido pelo hook (tabela existente e com linhas) vira contador.
  const hasMeasuredStats = !isStatsError && !!stats?.hasMessagingSource;
  const formatStat = (value: number | null | undefined) => {
    if (isLoadingStats) return '…';
    if (isStatsError || !hasMeasuredStats || value === null || value === undefined) return '--';
    return String(value);
  };
  let statsHint = 'sem dado';
  if (isLoadingStats) statsHint = 'carregando…';
  else if (hasMeasuredStats) statsHint = 'medido em whatsapp_messages';

  const statsItems = [
    {
      label: 'Mensagens Enviadas',
      value: formatStat(stats?.messagesSent),
      icon: Send,
      color: 'text-info-strong',
    },
    {
      label: 'Entregues',
      value: formatStat(stats?.delivered),
      icon: CheckCircle2,
      color: 'text-success-strong',
    },
    {
      label: 'Lidas',
      value: formatStat(stats?.read),
      icon: MessageCircle,
      color: 'text-accent-strong',
    },
    {
      label: 'Respondidas',
      value: formatStat(stats?.replied),
      icon: Users,
      color: 'text-warning-strong',
    },
  ];

  if (isLoading && !localConfig) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!config) return null;

  const automationRules = [
    {
      name: 'Follow-up Automático',
      description: 'Enviar WhatsApp quando email não for aberto em 24h',
      enabled: config.auto_follow_up,
      icon: Zap,
    },
    {
      name: 'Horário Comercial',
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
              Follow-up automático via WhatsApp quando emails não são abertos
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

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statsItems.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card>
              <CardContent className="p-4">
                <item.icon className={cn('mb-2 h-5 w-5', item.color)} />
                <div className="text-2xl font-bold" aria-label={item.label}>
                  {item.value}
                </div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-[11px] text-muted-foreground/80">{statsHint}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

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
              <Label>Ativar Integração</Label>
              <Switch
                checked={config.enabled}
                onCheckedChange={(checked) => handleChange({ enabled: checked })}
                disabled={isUpdating}
              />
            </div>

            <div className="space-y-2">
              <Label>Número de Telefone</Label>
              <Input
                placeholder="+55 11 99999-9999"
                value={config.phone_number || ''}
                onChange={(e) => handleChange({ phone_number: e.target.value })}
                disabled={isUpdating}
              />
            </div>

            <div className="space-y-2">
              <Label>API Key</Label>
              <Input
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
              <Label>Delay do Follow-up (horas)</Label>
              <Select
                value={String(config.follow_up_delay)}
                onValueChange={(v) => handleChange({ follow_up_delay: Number(v) })}
                disabled={isUpdating}
              >
                <SelectTrigger>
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
              <Label>Mensagem de Follow-up</Label>
              <Textarea
                value={config.follow_up_message || ''}
                onChange={(e) => handleChange({ follow_up_message: e.target.value })}
                rows={3}
                placeholder="Use {{assunto}} para o assunto do email"
                disabled={isUpdating}
              />
              <p className="text-xs text-muted-foreground">
                Variáveis disponíveis: {'{{nome}}'}, {'{{assunto}}'}, {'{{empresa}}'}
              </p>
            </div>

            <Button className="w-full gap-2" onClick={handleSave} disabled={isUpdating}>
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {isUpdating ? 'Salvando...' : 'Salvar Configurações'}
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
                  { step: '4', label: 'Follow-up enviado', desc: 'Monitora resposta' },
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
