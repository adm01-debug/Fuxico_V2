import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AlertCircle, CheckCircle2, Shield, Info, Mail } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AuditTab } from '@/components/dashboard/AuditTab';
import { matchFirst } from '@/lib/variant';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';

interface AuditLogsProps {
  hideTitle?: boolean;
}

export default function AuditLogs({ hideTitle = false }: AuditLogsProps) {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const {
    data: logs,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['audit-logs', typeFilter],
    queryFn: async () => {
      let query = supabase.from('audit_logs').select('*').order('created_at', { ascending: false });

      if (typeFilter !== 'all') {
        query = query.eq('event_type', typeFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const hasActiveFilters = searchTerm.trim() !== '' || typeFilter !== 'all';
  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
  };

  const filteredLogs = logs?.filter(
    (log) =>
      log.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.event_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'error':
      case 'critical':
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-4 w-4" /> Erro
          </Badge>
        );
      case 'warning':
        return (
          <Badge variant="warning" className="gap-1">
            <AlertCircle className="h-4 w-4" /> Aviso
          </Badge>
        );
      case 'info':
        return (
          <Badge variant="secondary" className="gap-1">
            <Info className="h-4 w-4" /> Info
          </Badge>
        );
      case 'success':
        return (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-4 w-4" /> Sucesso
          </Badge>
        );
      default:
        return <Badge variant="outline">{severity}</Badge>;
    }
  };

  const getEventTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      gmail_auth: 'Autenticação Gmail',
      oauth_failure: 'Falha OAuth',
      delivery_error: 'Erro de Entrega',
      tracking_error: 'Erro de Tracking',
      security_event: 'Evento de Segurança',
    };
    return labels[type] || type;
  };

  return (
    <div className="container mx-auto space-y-6">
      <div className="flex flex-col gap-2">
        {!hideTitle && (
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <Shield className="h-8 w-8 text-primary" /> Auditoria de Segurança
          </h1>
        )}
        <p className="text-sm text-muted-foreground">
          Acompanhe tentativas de autenticação, erros de sistema e eventos de segurança.
        </p>
      </div>

      <Tabs defaultValue="events" className="space-y-6">
        <TabsList>
          <TabsTrigger value="events" className="gap-2">
            <Shield className="h-4 w-4" />
            Eventos de Segurança
          </TabsTrigger>
          <TabsTrigger value="emails" className="gap-2">
            <Mail className="h-4 w-4" />
            Emails e Fraude
          </TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            <div className="w-full space-y-2 md:max-w-sm md:flex-1">
              <Label htmlFor="audit-search" className="text-sm font-medium">
                Buscar nos registros
              </Label>
              <Input
                id="audit-search"
                placeholder="Filtrar por descrição ou tipo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-full space-y-2 md:w-[200px]">
              <Label htmlFor="audit-type-filter" className="text-sm font-medium">
                Tipo de Evento
              </Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger id="audit-type-filter">
                  <SelectValue placeholder="Todos os tipos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="gmail_auth">Autenticação Gmail</SelectItem>
                  <SelectItem value="oauth_failure">Falhas OAuth</SelectItem>
                  <SelectItem value="delivery_error">Erros de Entrega</SelectItem>
                  <SelectItem value="tracking_error">Erros de Tracking</SelectItem>
                  <SelectItem value="security_event">Segurança</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Histórico de Eventos</CardTitle>
              <CardDescription>
                Registros detalhados de atividades críticas na sua conta.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {matchFirst(
                [
                  [
                    isLoading,
                    () => <div className="flex justify-center py-8">Carregando auditoria...</div>,
                  ],
                  [
                    isError,
                    () => (
                      <ErrorState
                        title="Não foi possível carregar os eventos"
                        onRetry={() => refetch()}
                      />
                    ),
                  ],
                  [
                    filteredLogs && filteredLogs.length > 0,
                    () => (
                      <div className="overflow-x-auto rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Data/Hora</TableHead>
                              <TableHead>Evento</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="hidden md:table-cell">Descrição</TableHead>
                              <TableHead className="hidden md:table-cell">IP</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {(filteredLogs ?? []).map((log) => (
                              <TableRow key={log.id}>
                                <TableCell className="whitespace-nowrap font-medium">
                                  {log.created_at
                                    ? format(new Date(log.created_at), 'dd/MM/yyyy HH:mm:ss', {
                                        locale: ptBR,
                                      })
                                    : 'N/A'}
                                </TableCell>
                                <TableCell className="whitespace-nowrap">
                                  {getEventTypeLabel(log.event_type)}
                                  {log.description && (
                                    <div
                                      className="line-clamp-1 max-w-[150px] text-xs text-muted-foreground md:hidden"
                                      title={log.description}
                                    >
                                      {log.description}
                                    </div>
                                  )}
                                </TableCell>
                                <TableCell className="whitespace-nowrap">
                                  {getSeverityBadge(log.severity || 'info')}
                                </TableCell>
                                <TableCell
                                  className="hidden max-w-[300px] truncate md:table-cell"
                                  title={log.description || ''}
                                >
                                  {log.description}
                                </TableCell>
                                <TableCell className="hidden text-xs text-muted-foreground md:table-cell">
                                  {log.ip_address || 'Sistema'}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ),
                  ],
                ],
                () => {
                  if (!hasActiveFilters) {
                    return (
                      <EmptyState
                        type="search"
                        title="Nenhum evento registrado"
                        description="Quando houver uma atividade crítica na sua conta, ela aparece aqui."
                      />
                    );
                  }
                  return (
                    <EmptyState
                      type="search"
                      title="Nenhum evento com esses filtros"
                      description="Tente outro termo ou limpe os filtros para ver tudo."
                      action={{ label: 'Limpar filtros', onClick: clearFilters }}
                    />
                  );
                }
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="emails" className="space-y-6">
          <AuditTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
