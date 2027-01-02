import { useEffect, useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AlertCircle, CheckCircle2, Shield, Info, Filter, Mail } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AuditTab } from '@/components/dashboard/AuditTab';
import { matchFirst } from '@/lib/variant';
import { Pagination } from '@/components/ui/pagination';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';

const PAGE_SIZE = 20;

export default function AuditLogs() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const searchFieldId = useId();
  const typeFilterId = useId();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTerm(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const {
    data: logsPage,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['audit-logs', typeFilter, page, debouncedTerm],
    queryFn: async () => {
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      let query = supabase
        .from('audit_logs')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

      if (typeFilter !== 'all') {
        query = query.eq('event_type', typeFilter);
      }

      const term = debouncedTerm.trim();
      if (term) {
        const safe = term.replace(/[,()%"]/g, '');
        if (safe) {
          query = query.or(`description.ilike.%${safe}%,event_type.ilike.%${safe}%`);
        }
      }

      const { data, error, count } = await query.range(from, to);
      if (error) throw error;
      return { rows: data ?? [], count: count ?? 0 };
    },
    enabled: !!user,
  });

  const rows = logsPage?.rows ?? [];
  const total = logsPage?.count ?? 0;
  const hasFilters = debouncedTerm.trim() !== '' || typeFilter !== 'all';
  const clearFilters = () => {
    setSearchTerm('');
    setDebouncedTerm('');
    setTypeFilter('all');
    setPage(1);
  };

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
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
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
          <div className="flex flex-col items-end gap-4 md:flex-row">
            <div className="flex-1 space-y-2">
              <label htmlFor={searchFieldId} className="text-sm font-medium">Buscar nos registros</label>
              <Input
                id={searchFieldId}
                placeholder="Filtrar por descrição ou tipo..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="max-w-sm"
              />
            </div>
            <div className="w-full space-y-2 md:w-[200px]">
              <label htmlFor={typeFilterId} className="text-sm font-medium">Tipo de Evento</label>
              <Select
                value={typeFilter}
                onValueChange={(value) => {
                  setTypeFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger id={typeFilterId}>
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
                        description="Seus registros de auditoria continuam guardados."
                        isRetrying={isFetching}
                        onRetry={() => void refetch()}
                      />
                    ),
                  ],
                  [
                    rows.length > 0,
                    () => (
                      <div>
                        <div className="overflow-x-auto rounded-md border">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="whitespace-nowrap">Data/Hora</TableHead>
                                <TableHead>Evento</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="hidden md:table-cell">Descrição</TableHead>
                                <TableHead className="hidden lg:table-cell">IP</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {rows.map((log) => (
                                <TableRow key={log.id}>
                                  <TableCell
                                    className="whitespace-nowrap px-3 py-2 font-medium"
                                    title={
                                      log.created_at
                                        ? format(new Date(log.created_at), 'dd/MM/yyyy HH:mm:ss', {
                                            locale: ptBR,
                                          })
                                        : undefined
                                    }
                                  >
                                    <span className="block">
                                      {log.created_at
                                        ? format(new Date(log.created_at), 'dd/MM/yyyy HH:mm', {
                                            locale: ptBR,
                                          })
                                        : 'N/A'}
                                    </span>
                                    {log.description && (
                                      <span className="block max-w-[220px] truncate text-xs font-normal text-muted-foreground md:hidden">
                                        {log.description}
                                      </span>
                                    )}
                                  </TableCell>
                                  <TableCell className="whitespace-nowrap px-3 py-2">
                                    {getEventTypeLabel(log.event_type)}
                                  </TableCell>
                                  <TableCell className="px-3 py-2">
                                    {getSeverityBadge(log.severity || 'info')}
                                  </TableCell>
                                  <TableCell
                                    className="hidden max-w-[300px] truncate px-3 py-2 md:table-cell"
                                    title={log.description || ''}
                                  >
                                    {log.description}
                                  </TableCell>
                                  <TableCell className="hidden px-3 py-2 text-xs text-muted-foreground lg:table-cell">
                                    {log.ip_address || 'Sistema'}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        <Pagination
                          page={page}
                          pageSize={PAGE_SIZE}
                          total={total}
                          onPageChange={setPage}
                        />
                      </div>
                    ),
                  ],
                ],
                () =>
                  hasFilters ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Filter className="mb-4 h-12 w-12 text-muted-foreground" />
                      <h3 className="text-lg font-medium">Nenhum evento com esses filtros</h3>
                      <p className="text-muted-foreground">
                        Tente buscar por outro termo ou tipo de evento.
                      </p>
                      <Button variant="outline" className="mt-4" onClick={clearFilters}>
                        Limpar filtros
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Filter className="mb-4 h-12 w-12 text-muted-foreground" />
                      <h3 className="text-lg font-medium">Nenhum evento registrado</h3>
                      <p className="text-muted-foreground">
                        Os eventos de auditoria aparecerão aqui quando acontecerem.
                      </p>
                    </div>
                  )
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
