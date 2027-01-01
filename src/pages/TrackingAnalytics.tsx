import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';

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

const PAGE_SIZE = 20;

export default function TrackingAnalytics({
  hideTitle = false,
  embedded = false,
}: TrackingAnalyticsProps) {
  const [filters, setFilters] = useUrlFilters({ q: '' });
  const searchTerm = filters.q;
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const {
    data: monthlyStats,
    isLoading: monthlyLoading,
    isError: monthlyError,
    refetch: refetchMonthly,
  } = useTrackingMonthlyStats(12);

  const {
    data: history,
    isLoading,
    isError: historyError,
    refetch,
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

      if (error) throw error;
      return (data ?? []) as TrackingHistoryItem[];
    },
  });

  const filteredHistory = history?.filter(
    (item) =>
      item.recipient_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.subject?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const pageStart = (page - 1) * PAGE_SIZE;
  const pageItems = (filteredHistory ?? []).slice(pageStart, pageStart + PAGE_SIZE);
  const total = filteredHistory?.length ?? 0;
  const statsLoading = isLoading && !history;
  const statsError = historyError && !history;
  const noData = statsError || !history;
  const openingRate = history?.length
    ? Math.round((history.filter((i) => i.open_count > 0).length / history.length) * 100)
    : 0;

  return (
    <div className={cn(embedded ? 'space-y-6' : 'mx-auto max-w-[1400px] space-y-6 p-4 md:p-6')}>
      {!embedded && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BackButton onClick={() => navigate('/dashboard')} />
            <div>
              {!hideTitle && (
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Analytics de Tracking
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
              {statsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : noData ? (
                '—'
              ) : (
                history.length
              )}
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
              {statsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : noData ? (
                '—'
              ) : (
                `${openingRate}%`
              )}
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
              {statsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : noData ? (
                '—'
              ) : (
                history.reduce((acc: number, curr) => acc + (curr.open_count || 0), 0)
              )}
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
              {statsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : noData ? (
                '—'
              ) : (
                history.reduce((acc: number, curr) => acc + (curr.click_count || 0), 0)
              )}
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
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Buscar por e-mail ou assunto..."
                aria-label="Buscar por e-mail ou assunto"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 pl-8 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={searchTerm}
                onChange={(e) => {
                  setFilters({ q: e.target.value });
                  setPage(1);
                }}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="space-y-2" role="status" aria-label="Carregando histórico">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : statsError ? (
            <ErrorState
              title="Não foi possível carregar o histórico"
              description="Verifique sua conexão."
              isRetrying={isLoading}
              onRetry={() => void refetch()}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Destinatário</TableHead>
                      <TableHead>Assunto</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead numeric>Aberturas</TableHead>
                      <TableHead numeric>Cliques</TableHead>
                      <TableHead className="text-right">Última Atividade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHistory?.length ? (
                      pageItems.map((item) => (
                        <TableRow key={item.tracking_id}>
                          <TableCell
                            className="max-w-xs truncate font-medium"
                            title={item.recipient_email ?? undefined}
                          >
                            {item.recipient_email}
                          </TableCell>
                          <TableCell
                            className="max-w-sm truncate"
                            title={item.subject ?? undefined}
                          >
                            {item.subject}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                            {format(new Date(item.sent_at), 'dd MMM, HH:mm', { locale: ptBR })}
                          </TableCell>
                          <TableCell numeric className="text-right tabular-nums">
                            {item.open_count}
                          </TableCell>
                          <TableCell numeric className="text-right tabular-nums">
                            {item.click_count}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right text-sm text-muted-foreground">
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
              <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Evolução mensal</CardTitle>
          <CardDescription>Aberturas, cliques e bounces dos últimos 12 meses.</CardDescription>
        </CardHeader>
        <CardContent>
          <TrackingMonthlyChart
            data={monthlyStats ?? []}
            isLoading={monthlyLoading}
            isError={monthlyError}
            isRetrying={monthlyLoading}
            onRetry={() => void refetchMonthly()}
          />
        </CardContent>
      </Card>
    </div>
  );
}
