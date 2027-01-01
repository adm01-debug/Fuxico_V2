import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Mail, Eye, Percent, MousePointerClick } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { ErrorState } from '@/components/ui/error-state';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BackButton } from '@/components/ui/back-button';
import { useNavigate } from 'react-router-dom';
import type { TrackingHistoryItem } from '@/types/tracking-history';
import { useTrackingMonthlyStats } from '@/hooks/use-tracking-monthly-stats';
import { useUrlFilters } from '@/hooks/use-url-filters';
import { TrackingMonthlyChart } from '@/components/dashboard/TrackingMonthlyChart';
import { cn } from '@/lib/utils';

interface TrackingAnalyticsProps {
  hideTitle?: boolean;
  embedded?: boolean;
}

export default function TrackingAnalytics({
  hideTitle = false,
  embedded = false,
}: TrackingAnalyticsProps) {
  const [filters, setFilters] = useUrlFilters({ q: '' });
  const searchTerm = filters.q;
  const navigate = useNavigate();
  const {
    data: monthlyStats,
    isLoading: monthlyLoading,
    isError: monthlyError,
    refetch: refetchMonthly,
    isFetching: monthlyFetching,
  } = useTrackingMonthlyStats(12);

  const {
    data: history,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['tracking-history'],
    queryFn: async () => {
      // Query direta à view via REST API (RLS filtra por user_id via JWT)
      // Evita dependência da Edge Function que tem CORS restrito em dev
      const {
        data: { user },
      } = await supabase.auth.getUser();
      // A view v_tracking_summary não consta nos tipos gerados; acessamos via
      // cliente sem schema tipado (RLS continua filtrando por user_id).
      const untyped = supabase as unknown as SupabaseClient;
      let query = untyped
        .from('v_tracking_summary')
        .select('*')
        .order('sent_at', { ascending: false })
        .limit(500);

      if (user) {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Tracking analytics query failed:', error);
        throw error;
      }
      return (data ?? []) as TrackingHistoryItem[];
    },
  });

  const totalEmails = history?.length ?? 0;
  const totalAberturas =
    history?.reduce((acc: number, curr) => acc + (curr.open_count || 0), 0) || 0;
  const totalCliques =
    history?.reduce((acc: number, curr) => acc + (curr.click_count || 0), 0) || 0;

  const filteredHistory = history?.filter(
    (item) =>
      item.recipient_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.subject?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const taxaAbertura = history?.length
    ? Math.round((history.filter((i) => i.open_count > 0).length / history.length) * 100)
    : 0;

  const renderValorIndicador = (valor: React.ReactNode) => {
    if (isLoading) return <Skeleton className="h-8 w-20" />;
    if (isError) return '—';
    return <>{valor}</>;
  };

  const renderConteudoTabela = () => {
    if (isLoading) {
      return (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      );
    }
    if (isError) {
      return (
        <ErrorState
          title="Não foi possível carregar o histórico"
          description="Verifique sua conexão e tente de novo."
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      );
    }
    return (
      <div className="overflow-x-auto">
        <Table className="[&_td]:align-top">
          <TableHeader>
            <TableRow>
              <TableHead>Destinatário</TableHead>
              <TableHead className="hidden md:table-cell">Assunto</TableHead>
              <TableHead className="hidden md:table-cell">Data</TableHead>
              <TableHead numeric>Aberturas</TableHead>
              <TableHead numeric>Cliques</TableHead>
              <TableHead className="hidden text-right md:table-cell">Última atividade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredHistory?.length ? (
              filteredHistory.map((item) => (
                <TableRow key={item.tracking_id}>
                  <TableCell
                    className="max-w-xs truncate font-medium"
                    title={item.recipient_email ?? undefined}
                  >
                    {item.recipient_email}
                    <div className="max-w-[170px] truncate text-xs text-muted-foreground md:hidden">
                      {item.subject}
                    </div>
                    <div className="whitespace-nowrap text-xs text-muted-foreground md:hidden">
                      {format(new Date(item.sent_at), 'dd MMM, HH:mm', { locale: ptBR })}
                    </div>
                  </TableCell>
                  <TableCell className="hidden max-w-sm truncate md:table-cell" title={item.subject ?? undefined}>
                    {item.subject}
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground md:table-cell">
                    {format(new Date(item.sent_at), 'dd MMM, HH:mm', { locale: ptBR })}
                  </TableCell>
                  <TableCell numeric className="text-right tabular-nums">
                    {item.open_count}
                  </TableCell>
                  <TableCell numeric className="text-right tabular-nums">
                    {item.click_count}
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-right text-sm text-muted-foreground md:table-cell">
                    {item.last_opened_at
                      ? format(new Date(item.last_opened_at), 'dd/MM HH:mm', {
                          locale: ptBR,
                        })
                      : 'Nunca'}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Nenhum registro encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <div className={cn(embedded ? 'space-y-6' : 'mx-auto max-w-[1400px] space-y-6 p-4 md:p-6')}>
      {!embedded && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <BackButton onClick={() => navigate('/dashboard')} />
            <div>
              {!hideTitle && (
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Histórico de rastreamento
                </h1>
              )}
              <p className="text-sm text-muted-foreground">
                Monitore aberturas e cliques em tempo real.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-1">
            <CardTitle className="font-medium">Total Enviado</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tabular-nums">
              {renderValorIndicador(totalEmails)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-1">
            <CardTitle className="font-medium">Taxa de Abertura</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tabular-nums">
              {renderValorIndicador(taxaAbertura)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-1">
            <CardTitle className="font-medium">Total Aberturas</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tabular-nums">
              {renderValorIndicador(totalAberturas)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-1">
            <CardTitle className="font-medium">Total Cliques</CardTitle>
            <MousePointerClick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tabular-nums">
              {renderValorIndicador(totalCliques)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <CardTitle>Histórico de Eventos</CardTitle>
              <CardDescription>
                Lista detalhada de todas as interações com seus e-mails.
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                placeholder="Buscar por e-mail ou assunto..."
                aria-label="Buscar por e-mail ou assunto"
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setFilters({ q: e.target.value })}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>{renderConteudoTabela()}</CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Evolução mensal</CardTitle>
          <CardDescription>Aberturas, cliques e devoluções dos últimos 12 meses.</CardDescription>
        </CardHeader>
        <CardContent>
          <TrackingMonthlyChart
            data={monthlyStats ?? []}
            isLoading={monthlyLoading}
            isError={monthlyError}
            onRetry={() => refetchMonthly()}
            isRetrying={monthlyFetching}
          />
        </CardContent>
      </Card>
    </div>
  );
}
