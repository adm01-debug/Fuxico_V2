import { memo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, CheckCircle, Users, Mail, Shield, Settings, UserCog } from 'lucide-react';
import { AuditConfigTab } from './AuditConfigTab';
import { UserRolesTab } from './UserRolesTab';
import { AuditStatsCards } from '@/features/audit/components/AuditStatsCards';
import { AlertRow, LogRow } from '@/features/audit/components/AuditTableRows';
import {
  useIsAdmin,
  useEmailAuditLogs,
  useFraudAlerts,
  useResolveAlert,
  useAuditStats,
  useUserActivitySummary,
} from '@/features/audit/hooks/use-email-audit';
import { toast } from 'sonner';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { matchFirst } from '@/lib/variant';
import { ErrorState } from '@/components/ui/error-state';

function AuditTabBase() {
  const { data: isAdmin, isLoading: isLoadingAdmin } = useIsAdmin();
  const [directionFilter, setDirectionFilter] = useState<string>('all');
  const [showResolved, setShowResolved] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const canLoadAudit = isAdmin === true;
  const { data: stats, isError: isErrorStats } = useAuditStats({ enabled: canLoadAudit });
  const {
    data: alerts = [],
    isLoading: isLoadingAlerts,
    isError: isErrorAlerts,
    refetch: refetchAlerts,
  } = useFraudAlerts(showResolved, {
    enabled: canLoadAudit,
  });
  const {
    data: logs = [],
    isLoading: isLoadingLogs,
    isError: isErrorLogs,
    refetch: refetchLogs,
  } = useEmailAuditLogs(
    {
      direction: directionFilter === 'all' ? undefined : (directionFilter as 'sent' | 'received'),
    },
    { enabled: canLoadAudit }
  );
  const {
    data: userActivity = [],
    isLoading: isLoadingActivity,
    isError: isErrorActivity,
    refetch: refetchActivity,
  } = useUserActivitySummary({ enabled: canLoadAudit });
  const resolveAlert = useResolveAlert();

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSeverity = severityFilter === 'all' || alert.severity === severityFilter;
    const matchesType = typeFilter === 'all' || alert.alert_type === typeFilter;
    return matchesSeverity && matchesType;
  });

  const handleResolveAlert = async (alertId: string) => {
    try {
      await resolveAlert.mutateAsync(alertId);
      toast.success('Alerta marcado como resolvido');
    } catch {
      toast.error('Erro ao resolver alerta');
    }
  };

  if (isLoadingAdmin) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <Card role="article">
        <CardContent className="py-12">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <Shield className="h-16 w-16 text-muted-foreground" />
            <div>
              <h3 className="text-lg font-semibold">Acesso Restrito</h3>
              <p className="text-muted-foreground">
                Apenas administradores podem acessar o painel de auditoria.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className="space-y-6"
      role="region"
      aria-label="Painel de Auditoria de Emails"
      id="audit-emails"
    >
      <AuditStatsCards stats={stats} isError={isErrorStats} />

      <Tabs defaultValue="alerts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="alerts" className="gap-2">
            <AlertTriangle className="h-4 w-4" />
            Alertas de Fraude
            {(stats?.unresolvedAlerts || 0) > 0 && (
              <Badge variant="destructive" className="ml-1">
                {stats?.unresolvedAlerts}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-2">
            <Mail className="h-4 w-4" />
            Logs de Email
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <Users className="h-4 w-4" />
            Atividade por Usuário
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-2">
            <UserCog className="h-4 w-4" />
            Gerenciar Roles
          </TabsTrigger>
          <TabsTrigger value="config" className="gap-2">
            <Settings className="h-4 w-4" />
            Configurações
          </TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="space-y-4">
          <Card role="article">
            <CardHeader>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Alertas de Fraude</CardTitle>
                    <CardDescription>
                      Atividades suspeitas detectadas automaticamente
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="show-resolved"
                      checked={showResolved}
                      onCheckedChange={setShowResolved}
                    />
                    <Label htmlFor="show-resolved">Mostrar resolvidos</Label>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Select value={severityFilter} onValueChange={setSeverityFilter}>
                    <SelectTrigger className="w-[160px]">
                      <SelectValue placeholder="Severidade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas severidades</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="low">Baixa</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Tipo de alerta" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os tipos</SelectItem>
                      <SelectItem value="suspicious_hours">Horário Suspeito</SelectItem>
                      <SelectItem value="external_recipient">Destinatário Externo</SelectItem>
                      <SelectItem value="volume_anomaly">Volume Anormal</SelectItem>
                    </SelectContent>
                  </Select>
                  {(severityFilter !== 'all' || typeFilter !== 'all') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSeverityFilter('all');
                        setTypeFilter('all');
                      }}
                    >
                      Limpar filtros
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {matchFirst(
                [
                  [
                    isLoadingAlerts,
                    () => (
                      <div className="flex justify-center py-8">
                        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
                      </div>
                    ),
                  ],
                  [
                    isErrorAlerts,
                    () => (
                      <ErrorState
                        title="Não foi possível carregar os alertas"
                        description="Os alertas continuam guardados."
                        isRetrying={isLoadingAlerts}
                        onRetry={() => void refetchAlerts()}
                      />
                    ),
                  ],
                  [
                    filteredAlerts.length === 0,
                    () => (
                      <div className="py-8 text-center text-muted-foreground">
                        <CheckCircle className="mx-auto mb-4 h-12 w-12 text-success-strong" />
                        <p>
                          Nenhum alerta {showResolved ? '' : 'pendente'}{' '}
                          {severityFilter !== 'all' || typeFilter !== 'all'
                            ? 'com os filtros selecionados'
                            : ''}
                        </p>
                      </div>
                    ),
                  ],
                ],
                () => (
                  <ScrollArea className="h-[400px]">
                    <Table aria-label="Tabela de alertas de auditoria">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Usuário</TableHead>
                          <TableHead>Descrição</TableHead>
                          <TableHead>Severidade</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredAlerts.map((alert) => (
                          <AlertRow
                            key={alert.id}
                            alert={alert}
                            onResolve={handleResolveAlert}
                            isResolving={resolveAlert.isPending}
                          />
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card role="article">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Logs de Email</CardTitle>
                  <CardDescription>
                    Histórico completo de emails enviados e recebidos
                  </CardDescription>
                </div>
                <Select value={directionFilter} onValueChange={setDirectionFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filtrar por tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="sent">Enviados</SelectItem>
                    <SelectItem value="received">Recebidos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {matchFirst(
                [
                  [
                    isLoadingLogs,
                    () => (
                      <div className="flex justify-center py-8">
                        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
                      </div>
                    ),
                  ],
                  [
                    isErrorLogs,
                    () => (
                      <ErrorState
                        title="Não foi possível carregar os logs de email"
                        description="Os registros continuam guardados."
                        isRetrying={isLoadingLogs}
                        onRetry={() => void refetchLogs()}
                      />
                    ),
                  ],
                  [
                    logs.length === 0,
                    () => (
                      <div className="py-8 text-center text-muted-foreground">
                        <Mail className="mx-auto mb-4 h-12 w-12 opacity-50" />
                        <p>Nenhum log de email encontrado</p>
                      </div>
                    ),
                  ],
                ],
                () => (
                  <ScrollArea className="h-[400px]">
                    <Table aria-label="Tabela de logs de email">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Direção</TableHead>
                          <TableHead>Usuário</TableHead>
                          <TableHead>De/Para</TableHead>
                          <TableHead>Assunto</TableHead>
                          <TableHead>Externo</TableHead>
                          <TableHead>Data/Hora</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {logs.map((log) => (
                          <LogRow key={log.id} log={log} />
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card role="article">
            <CardHeader>
              <CardTitle>Atividade por Usuário</CardTitle>
              <CardDescription>Resumo de emails por usuário hoje</CardDescription>
            </CardHeader>
            <CardContent>
              {matchFirst(
                [
                  [
                    isLoadingActivity,
                    () => (
                      <div className="flex justify-center py-8">
                        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
                      </div>
                    ),
                  ],
                  [
                    isErrorActivity,
                    () => (
                      <ErrorState
                        title="Não foi possível carregar a atividade por usuário"
                        description="O resumo continua guardado."
                        isRetrying={isLoadingActivity}
                        onRetry={() => void refetchActivity()}
                      />
                    ),
                  ],
                  [
                    userActivity.length === 0,
                    () => (
                      <div className="py-8 text-center text-muted-foreground">
                        <Users className="mx-auto mb-4 h-12 w-12 opacity-50" />
                        <p>Nenhuma atividade registrada hoje</p>
                      </div>
                    ),
                  ],
                ],
                () => (
                <Table aria-label="Tabela de atividade por usuário">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuário</TableHead>
                      <TableHead numeric>Enviados</TableHead>
                      <TableHead numeric>Recebidos</TableHead>
                      <TableHead numeric>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userActivity.map((user) => (
                      <TableRow key={user.user_id}>
                        <td className="p-4 font-medium">{user.user_email}</td>
                        <td className="p-4 text-center">
                          <Badge variant="outline" className="gap-1">
                            <ArrowUpRight className="h-4 w-4" />
                            {user.sent}
                          </Badge>
                        </td>
                        <td className="p-4 text-center">
                          <Badge variant="outline" className="gap-1">
                            <ArrowDownLeft className="h-4 w-4" />
                            {user.received}
                          </Badge>
                        </td>
                        <td className="p-4 text-center font-semibold">
                          {user.sent + user.received}
                        </td>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                )
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="space-y-4">
          <UserRolesTab />
        </TabsContent>
        <TabsContent value="config" className="space-y-4">
          <AuditConfigTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export const AuditTab = memo(AuditTabBase);
export default AuditTab;
