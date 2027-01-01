import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useUserPreferences } from '@/hooks/use-user-preferences';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import {
  Bell,
  Volume2,
  Monitor,
  Mail,
  FileText,
  Loader2,
  Clock,
  Play,
  VolumeX,
  Volume1,
  Type,
  Link2,
  Download,
  RefreshCw,
  Unlink,
} from 'lucide-react';
import { NavigationHeader } from '@/components/navigation/NavigationHeader';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import {
  playNotificationSound,
  NOTIFICATION_SOUNDS,
  NotificationSoundType,
} from '@/lib/notification-sound';
import { matchFirst } from '@/lib/variant';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  useDsarRequests,
  useRequestDsarExport,
  useRefreshDsarExport,
  useRequestDsarDeletion,
  downloadDsarExport,
  isDsarLinkExpired,
  describeDsarRequest,
  hasOpenDeletion,
  DSAR_STATUS_LABELS,
  DSAR_TYPE_LABELS,
} from '@/hooks/use-dsar';
import {
  GMAIL_CONFIGURATION_QUERY_KEY,
  buildGmailConnectUrl,
  useDisconnectGmail,
  useGmailConfiguration,
} from '@/hooks/use-gmail-integration';
import { formatDateTime } from '@/lib/br-formats';

export default function Settings() {
  const {
    preferences,
    isLoading,
    error: preferencesError,
    refetch: refetchPreferences,
    updatePreferences,
    isUpdating,
  } = useUserPreferences();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const {
    data: dsarRequests = [],
    isLoading: isDsarLoading,
    isError: isDsarError,
    refetch: refetchDsar,
  } = useDsarRequests();
  const requestExport = useRequestDsarExport();
  const refreshExport = useRefreshDsarExport();
  const requestDeletion = useRequestDsarDeletion();
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const deletionPending = hasOpenDeletion(dsarRequests);
  const queryClient = useQueryClient();
  const {
    data: gmailConfig,
    isLoading: isGmailLoading,
    isError: isGmailError,
    refetch: refetchGmail,
  } = useGmailConfiguration();
  const disconnectGmail = useDisconnectGmail();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gmailStatus = params.get('gmail');
    if (!gmailStatus) return;

    if (gmailStatus === 'success') {
      toast.success('Gmail conectado', {
        description: 'A conta conectada aparece logo abaixo.',
      });
      queryClient.invalidateQueries({ queryKey: GMAIL_CONFIGURATION_QUERY_KEY });
    } else {
      toast.error('Não foi possível conectar o Gmail', {
        description: 'Autorize o acesso novamente para concluir a conexão.',
      });
    }

    params.delete('gmail');
    const query = params.toString();
    const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState({}, '', nextUrl);
  }, [queryClient]);

  const gmailSection = (() => {
    if (isGmailLoading) {
      return <Skeleton className="h-9 w-full sm:w-56" />;
    }

    if (!gmailConfig) {
      return (
        <Button
          onClick={() => {
            if (!user?.id) {
              toast.error('Faça login para conectar o Gmail');
              return;
            }
            window.location.href = buildGmailConnectUrl(user.id);
          }}
          className="w-full sm:w-auto"
        >
          Conectar Gmail Corporativo
        </Button>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={gmailConfig.is_active === false ? 'secondary' : 'default'}>
            {gmailConfig.is_active === false ? 'Inativo' : 'Conectado'}
          </Badge>
          <span className="break-all text-sm font-medium">{gmailConfig.email}</span>
        </div>
        {gmailConfig.created_at && (
          <p className="text-xs text-muted-foreground">
            Conectado em {formatDateTime(gmailConfig.created_at)}
          </p>
        )}
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          disabled={disconnectGmail.isPending}
          onClick={() =>
            disconnectGmail.mutate(undefined, {
              onSuccess: () =>
                toast.success('Gmail desconectado', {
                  description: 'Você pode conectar outra conta quando quiser.',
                }),
              onError: (error) =>
                toast.error('Não foi possível desconectar', {
                  description: error.message,
                }),
            })
          }
        >
          {disconnectGmail.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Desconectando...
            </>
          ) : (
            <>
              <Unlink className="mr-2 h-4 w-4" />
              Desconectar
            </>
          )}
        </Button>
      </div>
    );
  })();

  const handleExportData = () => {
    requestExport.mutate(undefined, {
      onSuccess: ({ result }) => {
        downloadDsarExport(result);
        toast.success('Exportação gerada', {
          description: 'O download dos seus dados foi iniciado.',
        });
      },
      onError: (error) => {
        toast.error('Não foi possível gerar a exportação', { description: error.message });
      },
    });
  };

  const handleRefreshExport = (dsarId: string) => {
    refreshExport.mutate(dsarId, {
      onSuccess: (result) => {
        downloadDsarExport(result);
        toast.success('Link renovado', { description: 'O download é válido por 24 horas.' });
      },
      onError: (error) => {
        toast.error('Não foi possível renovar o link', { description: error.message });
      },
    });
  };

  const handleRequestDeletion = () => {
    requestDeletion.mutate(undefined, {
      onSuccess: () => {
        setShowDeleteForm(false);
        setDeleteConfirmText('');
        toast.success('Solicita\u00e7\u00e3o de exclus\u00e3o registrada', {
          description:
            'O pedido ficou registrado e o prazo legal de conclus\u00e3o aparece no hist\u00f3rico abaixo.',
        });
      },
      onError: (error) => {
        toast.error('N\u00e3o foi poss\u00edvel registrar a solicita\u00e7\u00e3o', {
          description: error.message,
        });
      },
    });
  };

  const handleToggle = (key: string, value: boolean) => {
    updatePreferences({ [key]: value });
  };

  const handleDigestChange = (value: string) => {
    updatePreferences({ email_digest_frequency: value });
  };

  const handleReminderDaysChange = (value: string) => {
    const days = parseInt(value, 10);
    if (!isNaN(days) && days >= 1 && days <= 30) {
      updatePreferences({ auto_reminder_days: days });
    }
  };

  const handleSoundTypeChange = (value: string) => {
    updatePreferences({ notification_sound_type: value });
    playNotificationSound('warning', value as NotificationSoundType, warningVolume);
  };

  const handleWarningVolumeChange = (value: number[]) => {
    updatePreferences({ warning_volume: value[0] });
  };

  const handleWarningVolumeCommit = (value: number[]) => {
    playNotificationSound('warning', currentSoundType, value[0]);
  };

  const handleCriticalVolumeChange = (value: number[]) => {
    updatePreferences({ critical_volume: value[0] });
  };

  const handleCriticalVolumeCommit = (value: number[]) => {
    playNotificationSound('critical', currentSoundType, value[0]);
  };

  const currentSoundType = (preferences?.notification_sound_type ??
    'gentle') as NotificationSoundType;
  const warningVolume = preferences?.warning_volume ?? 0.4;
  const criticalVolume = preferences?.critical_volume ?? 0.7;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6">
        <NavigationHeader
          title="Configurações"
          description={user?.email ?? undefined}
          fallbackPath="/dashboard"
        />

        {preferencesError ? (
          <Card>
            <ErrorState
              title="Não foi possível carregar suas preferências"
              description="Verifique a conexão e tente de novo."
              onRetry={() => void refetchPreferences()}
              isRetrying={isLoading}
            />
          </Card>
        ) : (
          <>
            {/* Notification Channels */}
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="sm: flex items-center gap-2">
                  <Bell className="h-5 w-5 shrink-0" />
                  Canais de Notificação
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Escolha como você quer receber notificações de tracking
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-4 pt-0 sm:space-y-6 sm:p-6 sm:pt-0">
                {/* Sound Toggle */}
                <div className="flex items-start justify-between gap-3 sm:items-center">
                  <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <Volume2 className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground sm:mt-0" />
                    <div className="min-w-0">
                      <Label htmlFor="sound" className="text-sm sm:text-base">
                        Som
                      </Label>
                      <p className="text-xs text-muted-foreground sm:text-sm">
                        Tocar som ao receber notificações
                      </p>
                    </div>
                  </div>
                  <Switch
                    id="sound"
                    checked={preferences?.sound_enabled ?? true}
                    onCheckedChange={(checked) => handleToggle('sound_enabled', checked)}
                    disabled={isUpdating}
                    className="shrink-0"
                  />
                </div>

                {preferences?.sound_enabled && (
                  <div className="space-y-4 pl-0 sm:pl-8">
                    {/* Sound Type */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                      <Label htmlFor="soundType" className="min-w-[80px] text-sm">
                        Tipo de som:
                      </Label>
                      <Select
                        value={currentSoundType}
                        onValueChange={handleSoundTypeChange}
                        disabled={isUpdating}
                      >
                        <SelectTrigger id="soundType" className="w-full sm:w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {NOTIFICATION_SOUNDS.map((sound) => (
                            <SelectItem key={sound.value} value={sound.value}>
                              {sound.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Warning Volume */}
                    <div className="space-y-2">
                      <Label htmlFor="warning-volume" className="text-sm">
                        Volume Aviso:
                      </Label>
                      <div className="flex items-center gap-2">
                        {matchFirst(
                          [
                            [
                              warningVolume === 0,
                              () => <VolumeX className="h-4 w-4 shrink-0 text-muted-foreground" />,
                            ],
                            [
                              warningVolume < 0.5,
                              () => <Volume1 className="h-4 w-4 shrink-0 text-muted-foreground" />,
                            ],
                          ],
                          () => (
                            <Volume2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                          )
                        )}
                        <Slider
                          id="warning-volume"
                          aria-label="Volume do aviso"
                          aria-valuetext={`${Math.round(warningVolume * 100)}%`}
                          value={[warningVolume]}
                          onValueChange={handleWarningVolumeChange}
                          onValueCommit={handleWarningVolumeCommit}
                          min={0}
                          max={1}
                          step={0.1}
                          className="flex-1"
                          disabled={isUpdating}
                        />
                        <span className="w-10 text-right text-sm text-muted-foreground">
                          {Math.round(warningVolume * 100)}%
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            playNotificationSound('warning', currentSoundType, warningVolume)
                          }
                          title="Testar som de aviso"
                          aria-label="Testar som de aviso"
                          className="h-9 w-9 shrink-0"
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Critical Volume */}
                    <div className="space-y-2">
                      <Label htmlFor="critical-volume" className="text-sm">
                        Volume Crítico:
                      </Label>
                      <div className="flex items-center gap-2">
                        {matchFirst(
                          [
                            [
                              criticalVolume === 0,
                              () => <VolumeX className="h-4 w-4 shrink-0 text-destructive" />,
                            ],
                            [
                              criticalVolume < 0.5,
                              () => <Volume1 className="h-4 w-4 shrink-0 text-destructive" />,
                            ],
                          ],
                          () => (
                            <Volume2 className="h-4 w-4 shrink-0 text-destructive" />
                          )
                        )}
                        <Slider
                          id="critical-volume"
                          aria-label="Volume do alerta crítico"
                          aria-valuetext={`${Math.round(criticalVolume * 100)}%`}
                          value={[criticalVolume]}
                          onValueChange={handleCriticalVolumeChange}
                          onValueCommit={handleCriticalVolumeCommit}
                          min={0}
                          max={1}
                          step={0.1}
                          className="flex-1"
                          disabled={isUpdating}
                        />
                        <span className="w-10 text-right text-sm text-muted-foreground">
                          {Math.round(criticalVolume * 100)}%
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            playNotificationSound('critical', currentSoundType, criticalVolume)
                          }
                          title="Testar som crítico"
                          aria-label="Testar som crítico"
                          className="h-9 w-9 shrink-0"
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                <Separator />

                {/* Desktop Notifications */}
                <div className="flex items-start justify-between gap-3 sm:items-center">
                  <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <Monitor className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground sm:mt-0" />
                    <div className="min-w-0">
                      <Label htmlFor="desktop" className="text-sm sm:text-base">
                        Desktop
                      </Label>
                      <p className="text-xs text-muted-foreground sm:text-sm">
                        Mostrar notificações do navegador
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {typeof Notification !== 'undefined' &&
                      Notification.permission === 'denied' && (
                        <span className="hidden text-xs text-destructive xs:inline">Bloqueado</span>
                      )}
                    {typeof Notification !== 'undefined' &&
                      Notification.permission === 'default' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => Notification.requestPermission()}
                          className="h-8 text-xs"
                        >
                          Ativar
                        </Button>
                      )}
                    {typeof Notification !== 'undefined' &&
                      Notification.permission === 'granted' && (
                        <span className="hidden text-xs text-success-strong xs:inline">Ativo</span>
                      )}
                    <Switch
                      id="desktop"
                      checked={preferences?.desktop_enabled ?? true}
                      onCheckedChange={(checked) => handleToggle('desktop_enabled', checked)}
                      disabled={isUpdating}
                      className="shrink-0"
                    />
                  </div>
                </div>

                <Separator />

                {/* Email Notifications */}
                <div className="flex items-start justify-between gap-3 sm:items-center">
                  <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground sm:mt-0" />
                    <div className="min-w-0">
                      <Label htmlFor="email" className="text-sm sm:text-base">
                        Email
                      </Label>
                      <p className="text-xs text-muted-foreground sm:text-sm">
                        Receber resumo por email
                      </p>
                    </div>
                  </div>
                  <Switch
                    id="email"
                    checked={preferences?.email_enabled ?? false}
                    onCheckedChange={(checked) => handleToggle('email_enabled', checked)}
                    disabled={isUpdating}
                    className="shrink-0"
                  />
                </div>

                {preferences?.email_enabled && (
                  <div className="flex flex-col gap-2 pl-0 sm:flex-row sm:items-center sm:gap-4 sm:pl-8">
                    <Label htmlFor="frequency" className="text-sm">
                      Frequência:
                    </Label>
                    <Select
                      value={preferences?.email_digest_frequency ?? 'daily'}
                      onValueChange={handleDigestChange}
                      disabled={isUpdating}
                    >
                      <SelectTrigger id="frequency" className="w-full sm:w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="realtime">Tempo real</SelectItem>
                        <SelectItem value="hourly">A cada hora</SelectItem>
                        <SelectItem value="daily">Diário</SelectItem>
                        <SelectItem value="weekly">Semanal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Event Types */}
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="sm: flex items-center gap-2">
                  <FileText className="h-5 w-5 shrink-0" />
                  Tipos de Evento
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Selecione quais eventos devem gerar notificações
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-4 pt-0 sm:space-y-6 sm:p-6 sm:pt-0">
                {/* Event toggles */}
                {[
                  {
                    id: 'notify_on_open',
                    label: 'Abertura de Email',
                    description: 'Quando alguém abre seu email',
                    key: 'notify_on_open',
                  },
                  {
                    id: 'notify_on_click',
                    label: 'Clique em Link',
                    description: 'Quando alguém clica em um link',
                    key: 'notify_on_click',
                  },
                  {
                    id: 'notify_on_document_view',
                    label: 'Visualização de Documento',
                    description: 'Quando alguém visualiza um documento',
                    key: 'notify_on_document_view',
                  },
                  {
                    id: 'notify_on_document_download',
                    label: 'Download de Documento',
                    description: 'Quando alguém baixa um documento',
                    key: 'notify_on_document_download',
                  },
                ].map((event, index, arr) => (
                  <div key={event.id}>
                    <div className="flex items-start justify-between gap-3 sm:items-center">
                      <div className="min-w-0">
                        <Label htmlFor={event.id} className="text-sm sm:text-base">
                          {event.label}
                        </Label>
                        <p className="text-xs text-muted-foreground sm:text-sm">
                          {event.description}
                        </p>
                      </div>
                      <Switch
                        id={event.id}
                        checked={
                          (preferences?.[event.key as keyof typeof preferences] as boolean) ?? true
                        }
                        onCheckedChange={(checked) => handleToggle(event.key, checked)}
                        disabled={isUpdating}
                        className="shrink-0"
                      />
                    </div>
                    {index < arr.length - 1 && <Separator className="mt-4 sm:mt-6" />}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Auto Reminder Settings */}
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="sm: flex items-center gap-2">
                  <Clock className="h-5 w-5 shrink-0" />
                  Lembretes Automáticos
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Configure lembretes automáticos para follow-up de emails não abertos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-4 pt-0 sm:space-y-6 sm:p-6 sm:pt-0">
                <div className="flex items-start justify-between gap-3 sm:items-center">
                  <div className="min-w-0">
                    <Label htmlFor="auto_reminder" className="text-sm sm:text-base">
                      Criar Lembretes Automaticamente
                    </Label>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Ao enviar emails rastreados, criar lembrete de follow-up
                    </p>
                  </div>
                  <Switch
                    id="auto_reminder"
                    checked={preferences?.auto_reminder_enabled ?? false}
                    onCheckedChange={(checked) => handleToggle('auto_reminder_enabled', checked)}
                    disabled={isUpdating}
                    className="shrink-0"
                  />
                </div>

                {preferences?.auto_reminder_enabled && (
                  <>
                    <Separator />
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <Label htmlFor="reminder_days" className="text-sm sm:text-base">
                          Dias para Lembrete
                        </Label>
                        <p className="text-xs text-muted-foreground sm:text-sm">
                          Após quantos dias sem abertura criar alerta
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          id="reminder_days"
                          type="number"
                          min={1}
                          max={30}
                          value={preferences?.auto_reminder_days ?? 3}
                          onChange={(e) => handleReminderDaysChange(e.target.value)}
                          disabled={isUpdating}
                          className="h-10 w-20"
                        />
                        <span className="text-sm text-muted-foreground">dias</span>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Accessibility Settings */}
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="sm: flex items-center gap-2">
                  <Type className="h-5 w-5 shrink-0" />
                  Acessibilidade
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Personalize a interface para melhor visualização
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 p-4 pt-0 sm:p-6 sm:pt-0">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="font_size" className="text-sm sm:text-base">
                      Tamanho da Fonte
                    </Label>
                    <span className="rounded bg-primary/10 px-2 py-0.5 text-sm font-medium text-primary">
                      {preferences?.font_size ?? 16}px
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted-foreground">A</span>
                    <Slider
                      id="font_size"
                      aria-label="Tamanho da letra"
                      aria-valuetext={`${preferences?.font_size ?? 16} px`}
                      value={[preferences?.font_size ?? 16]}
                      onValueChange={(value) => updatePreferences({ font_size: value[0] })}
                      min={12}
                      max={24}
                      step={1}
                      className="flex-1"
                      disabled={isUpdating}
                    />
                    <span className="text-lg text-muted-foreground">A</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Ajuste o tamanho base da fonte para facilitar a leitura. (Padrão: 16px)
                  </p>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Google Integration */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="sm: flex items-center gap-2">
              <Link2 className="h-5 w-5 shrink-0" />
              Integração Gmail
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Conecte sua conta corporativa para rastrear emails enviados pelo Gmail
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">
                Ao conectar sua conta, nossa extensão poderá sincronizar automaticamente o
                rastreamento de emails enviados.
              </p>
              {isGmailError ? (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm text-destructive-strong">Não foi possível carregar.</p>
                  <Button variant="outline" size="sm" onClick={() => void refetchGmail()}>
                    Tentar de novo
                  </Button>
                </div>
              ) : (
                gmailSection
              )}
            </div>
          </CardContent>
        </Card>

        {/* Account Section */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="sm:">Conta</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 p-4 pt-0 sm:flex-row sm:p-6 sm:pt-0">
            <Button
              variant="outline"
              onClick={() => navigate('/two-factor-auth')}
              className="w-full sm:w-auto"
            >
              Verificação em duas etapas
            </Button>
            <Button variant="destructive" onClick={signOut} className="w-full sm:w-auto">
              Sair da Conta
            </Button>
          </CardContent>
        </Card>

        {/* LGPD & Data Management */}
        <Card className="border-destructive/20">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="sm: text-destructive">Privacidade & LGPD</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Gerencie seus dados pessoais e direitos de privacidade
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
            <div className="flex flex-col gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-medium">Exportação de Dados</h4>
                <p className="text-xs text-muted-foreground">
                  Baixe uma cópia dos seus dados pessoais (LGPD, Art. 18). Inclui contatos, tracking
                  e preferências. O link de download fica válido por 24 horas.
                </p>
              </div>
              <Button
                variant="outline"
                className="w-full sm:w-auto"
                onClick={handleExportData}
                disabled={requestExport.isPending}
              >
                {requestExport.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Gerando exportação...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Exportar meus dados
                  </>
                )}
              </Button>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Solicitações</h4>
                {isDsarLoading && <Skeleton className="h-14 w-full" />}
                {isDsarError && (
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm text-destructive-strong">Não foi possível carregar.</p>
                    <Button variant="outline" size="sm" onClick={() => void refetchDsar()}>
                      Tentar de novo
                    </Button>
                  </div>
                )}
                {!isDsarLoading && !isDsarError && dsarRequests.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Nenhuma exportação solicitada ainda.
                  </p>
                )}
                {!isDsarLoading && !isDsarError && dsarRequests.length > 0 && (
                  <ul className="divide-y rounded-md border">
                    {dsarRequests.map((request) => {
                      const isInline = request.export_path?.startsWith('inline:') ?? false;
                      const linkExpired = isDsarLinkExpired(request);
                      const statusNote = describeDsarRequest(request);

                      return (
                        <li
                          key={request.id}
                          className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline">
                                {DSAR_TYPE_LABELS[request.request_type] ?? request.request_type}
                              </Badge>
                              <Badge
                                variant={request.status === 'completed' ? 'secondary' : 'outline'}
                              >
                                {DSAR_STATUS_LABELS[request.status] ?? request.status}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatDateTime(request.requested_at)}
                              </span>
                            </div>
                            {statusNote && (
                              <p className="text-xs text-muted-foreground">{statusNote}</p>
                            )}
                          </div>
                          {request.request_type === 'export' &&
                            request.status === 'completed' &&
                            !isInline && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="w-full sm:w-auto"
                                onClick={() => handleRefreshExport(request.id)}
                                disabled={refreshExport.isPending}
                              >
                                <RefreshCw className="mr-2 h-4 w-4" />
                                {linkExpired ? 'Gerar novo link' : 'Abrir link'}
                              </Button>
                            )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <Separator />
            <div className="flex flex-col gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-medium">Exclusão de Dados</h4>
                <p className="text-xs text-muted-foreground">
                  Registre a eliminação dos seus dados pessoais (LGPD, Art. 18). O pedido é
                  protocolado com prazo legal de até 15 dias corridos para a remoção definitiva das
                  informações de tracking, histórico e conta.
                </p>
                {deletionPending && (
                  <p className="text-xs font-medium text-destructive">
                    Já existe uma solicitação de exclusão em andamento.
                  </p>
                )}
              </div>
              {!showDeleteForm && (
                <Button
                  variant="outline"
                  className="w-full border-destructive/50 text-destructive hover:bg-destructive/10 sm:w-auto"
                  onClick={() => setShowDeleteForm(true)}
                  disabled={deletionPending}
                >
                  Excluir todos os meus dados
                </Button>
              )}
              {showDeleteForm && (
                <div className="space-y-3 rounded-md border border-destructive/40 p-3">
                  <p className="text-xs text-muted-foreground">
                    Confirme digitando <span className="font-mono font-semibold">EXCLUIR</span>{' '}
                    abaixo.
                  </p>
                  <Input
                    value={deleteConfirmText}
                    onChange={(event) => setDeleteConfirmText(event.target.value)}
                    placeholder="EXCLUIR"
                    aria-label="Confirmação da exclusão de dados"
                  />
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      variant="outline"
                      className="w-full border-destructive/50 text-destructive hover:bg-destructive/10 sm:w-auto"
                      onClick={handleRequestDeletion}
                      disabled={deleteConfirmText !== 'EXCLUIR' || requestDeletion.isPending}
                    >
                      {requestDeletion.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Confirmar solicitação
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full sm:w-auto"
                      onClick={() => {
                        setShowDeleteForm(false);
                        setDeleteConfirmText('');
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Saving indicator */}
        {isUpdating && (
          <div className="fixed bottom-4 left-4 right-4 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-primary-foreground shadow-lg sm:left-auto sm:justify-start">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm font-medium">Salvando alterações...</span>
          </div>
        )}
      </div>
    </div>
  );
}
