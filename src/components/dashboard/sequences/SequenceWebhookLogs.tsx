// =============================================================================
// FUXICO - Sequence Webhook Execution Logs Component
// =============================================================================

import { memo } from 'react';
import { useSequenceWebhookLogs } from '@/features/sequences/hooks/useSequenceWebhookLogs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2, CheckCircle, XCircle, Clock, RefreshCw, Zap } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

function SequenceWebhookLogsBase() {
  const { data: logs, isLoading, isError, refetch, isFetching } = useSequenceWebhookLogs(30);

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="px-4 pb-2 pt-4">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Execuções Automáticas</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader className="px-4 pb-2 pt-4">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Execuções Automáticas</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            Não foi possível carregar as execuções
            <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching}>
              Tentar de novo
            </Button>
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="px-4 pb-2 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Execuções Automáticas</CardTitle>
          </div>
          <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-1 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        {!logs || logs.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            Nenhuma execução registrada ainda
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Status</TableHead>
                  <TableHead className="w-[120px]">Processados</TableHead>
                  <TableHead className="w-[80px]">Erros</TableHead>
                  <TableHead>Mensagem</TableHead>
                  <TableHead className="w-[180px]">Data/Hora</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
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
                          Erro
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {log.payload?.processed !== undefined ? (
                        <Badge variant="secondary" className="font-mono">
                          {log.payload.processed}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {log.payload?.errors !== undefined && log.payload.errors > 0 ? (
                        <Badge variant="destructive" className="font-mono">
                          {log.payload.errors}
                        </Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">0</span>
                      )}
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <span className="block truncate text-sm text-muted-foreground">
                        {log.payload?.message || log.error || '—'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span
                          title={format(new Date(log.created_at), 'dd/MM/yyyy HH:mm:ss', {
                            locale: ptBR,
                          })}
                        >
                          {formatDistanceToNow(new Date(log.created_at), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export const SequenceWebhookLogs = memo(SequenceWebhookLogsBase);
