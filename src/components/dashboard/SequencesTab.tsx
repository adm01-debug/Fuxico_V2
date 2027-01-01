import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Search, Loader2, Play, Users, Send, MessageSquare } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { log } from '@/lib/logger';
import {
  useEmailSequences,
  useUpdateSequence,
  useDeleteSequence,
  useCreateSequence,
  EmailSequence,
} from '@/features/sequences/hooks/useEmailSequences';
import { SequenceCard } from './sequences/SequenceCard';
import { SequenceDetail } from './sequences/SequenceDetail';
import { CreateSequenceDialog } from './sequences/CreateSequenceDialog';
import { SequenceStatsChart } from './sequences/SequenceStatsChart';
import { SequenceWebhookLogs } from './sequences/SequenceWebhookLogs';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from './ConfirmDialog';
import { matchFirst } from '@/lib/variant';
import { pct } from '@/lib/br-formats';

function SequencesTabBase() {
  const [selectedSequenceId, setSelectedSequenceId] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmProcessOpen, setConfirmProcessOpen] = useState(false);

  const { data: sequences, isLoading, isError, isFetching, refetch } = useEmailSequences();
  const updateSequence = useUpdateSequence();
  const deleteSequence = useDeleteSequence();
  const createSequence = useCreateSequence();

  const handleStatusChange = useCallback(
    async (id: string, status: EmailSequence['status']) => {
      await updateSequence.mutateAsync({ id, status });
    },
    [updateSequence]
  );

  const handleDelete = useCallback(async () => {
    if (!deleteId) return;
    await deleteSequence.mutateAsync(deleteId);
    setDeleteId(null);
  }, [deleteId, deleteSequence]);

  const handleDuplicate = useCallback(
    async (sequence: EmailSequence) => {
      await createSequence.mutateAsync({
        name: `${sequence.name} (cópia)`,
        description: sequence.description || undefined,
        trigger_type: sequence.trigger_type,
      });
    },
    [createSequence]
  );

  const handleSequenceCreated = useCallback((sequence: EmailSequence) => {
    setSelectedSequenceId(sequence.id);
  }, []);

  const handleProcessSequences = useCallback(async () => {
    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('process-sequences');

      if (error) throw error;

      toast.success(`Processamento concluído: ${data?.processed || 0} emails enviados`);
      refetch();
    } catch (error) {
      log.error('Erro ao processar sequências:', error);
      toast.error('Erro ao processar sequências');
    } finally {
      setIsProcessing(false);
    }
  }, [refetch]);

  // Calculate aggregate stats
  const stats = useMemo(() => {
    if (!sequences || sequences.length === 0) {
      return { totalEnrolled: 0, totalCompleted: 0, totalReplied: 0, replyRate: 0 };
    }

    const totalEnrolled = sequences.reduce(
      (sum: number, seq: EmailSequence) => sum + (seq.total_enrolled || 0),
      0
    );
    const totalCompleted = sequences.reduce(
      (sum: number, seq: EmailSequence) => sum + (seq.total_completed || 0),
      0
    );
    const totalReplied = sequences.reduce(
      (sum: number, seq: EmailSequence) => sum + (seq.total_replied || 0),
      0
    );
    const replyRate = totalEnrolled > 0 ? (totalReplied / totalEnrolled) * 100 : 0;

    return { totalEnrolled, totalCompleted, totalReplied, replyRate };
  }, [sequences]);

  // Filter sequences
  const filteredSequences =
    sequences?.filter((seq: EmailSequence) => {
      const matchesSearch =
        seq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        seq.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || seq.status === statusFilter;
      return matchesSearch && matchesStatus;
    }) || [];

  // Show detail view if a sequence is selected
  if (selectedSequenceId) {
    return (
      <SequenceDetail sequenceId={selectedSequenceId} onBack={() => setSelectedSequenceId(null)} />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            Crie fluxos de follow-up automatizados baseados em comportamento
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setConfirmProcessOpen(true)}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Play className="mr-2 h-4 w-4" />
            )}
            {isProcessing ? 'Enviando…' : 'Enviar pendentes'}
          </Button>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Sequência
          </Button>
        </div>
      </div>

      {isError ? (
        <ErrorState
          title="Não foi possível carregar as sequências"
          description="Verifique sua conexão e tente de novo."
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Inscritos</p>
                    <p className="text-2xl font-bold">{stats.totalEnrolled}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="bg-info/10/10 rounded-lg p-2">
                    <Send className="h-5 w-5 text-info-strong" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">E-mails completos</p>
                    <p className="text-2xl font-bold">{stats.totalCompleted}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-success/10 p-2">
                    <MessageSquare className="h-5 w-5 text-success-strong" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Taxa de Resposta</p>
                    <p className="text-2xl font-bold">{pct(stats.replyRate)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Chart */}
          <SequenceStatsChart />

          {/* Webhook Execution Logs */}
          <SequenceWebhookLogs />

          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar sequências..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="draft">Rascunho</SelectItem>
                <SelectItem value="active">Ativa</SelectItem>
                <SelectItem value="paused">Pausada</SelectItem>
                <SelectItem value="archived">Arquivada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sequences Grid */}
          {isError
            ? null
            : matchFirst(
                [
                  [
                    isLoading,
                    () => (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-48" />
                        ))}
                      </div>
                    ),
                  ],
                  [
                    filteredSequences.length === 0,
                    () => (
                      <EmptyState
                        type="sequences"
                        title={
                          sequences?.length === 0
                            ? 'Nenhuma sequência criada'
                            : 'Nenhuma sequência encontrada'
                        }
                        description={
                          sequences?.length === 0
                            ? 'Crie sua primeira sequência de email automatizada para aumentar suas taxas de resposta.'
                            : 'Tente ajustar os filtros de busca.'
                        }
                        action={
                          sequences?.length === 0
                            ? {
                                label: 'Criar Primeira Sequência',
                                onClick: () => setIsCreateDialogOpen(true),
                                icon: <Plus className="h-4 w-4" />,
                              }
                            : undefined
                        }
                      />
                    ),
                  ],
                ],
                () => (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredSequences.map((sequence) => (
                      <SequenceCard
                        key={sequence.id}
                        sequence={sequence}
                        onSelect={setSelectedSequenceId}
                        onStatusChange={handleStatusChange}
                        onDelete={setDeleteId}
                        onDuplicate={handleDuplicate}
                      />
                    ))}
                  </div>
                )
              )}
        </>
      )}

      {/* Create Dialog */}
      <CreateSequenceDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSuccess={handleSequenceCreated}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Excluir Sequência"
        description="Tem certeza que deseja excluir esta sequência? Todos os dados de inscrições e histórico serão perdidos."
        confirmLabel="Excluir"
        onConfirm={handleDelete}
      />
      <ConfirmDialog
        open={confirmProcessOpen}
        onOpenChange={setConfirmProcessOpen}
        variant="warning"
        title="Enviar etapas pendentes agora?"
        description="Os contatos com etapa vencida nas sequências ativas receberão o e-mail imediatamente."
        confirmLabel="Enviar agora"
        onConfirm={handleProcessSequences}
      />
    </div>
  );
}

export const SequencesTab = React.memo(SequencesTabBase);
export default SequencesTab;
