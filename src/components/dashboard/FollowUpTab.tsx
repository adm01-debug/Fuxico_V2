import { memo, useState, type ReactNode } from 'react';
import { plural } from '@/lib/br-formats';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  useFollowUpReminders,
  useDueReminders,
  useCreateReminder,
  useUpdateReminderStatus,
  useDeleteReminder,
} from '@/hooks/use-follow-up-reminders';
import { useTrackedEmails } from '@/features/tracking/hooks/use-tracking';
import {
  Bell,
  BellRing,
  Clock,
  Mail,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Wand2,
  MoreVertical,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { AIFollowUpDialog } from './AIFollowUpDialog';
import { ConfirmDialog } from './ConfirmDialog';
import { TooltipWrapper } from '@/components/ui/tooltip-wrapper';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { log } from '@/lib/logger';
import { matchFirst } from '@/lib/variant';

function FollowUpTabBase() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState('');
  const [reminderDays, setReminderDays] = useState('3');
  const [filter, setFilter] = useState<'all' | 'pending' | 'due' | 'opened' | 'sent' | 'cancelled'>(
    'all'
  );
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [selectedEmailForAI, setSelectedEmailForAI] = useState<{
    recipient_email: string;
    subject: string;
    days_since_sent: number;
    tracking_id: string;
  } | null>(null);

  const { data: reminders = [], isLoading, isError, refetch } = useFollowUpReminders();
  const { data: dueReminders = [] } = useDueReminders();
  const { data: emails = [] } = useTrackedEmails({});
  const createReminder = useCreateReminder();
  const updateStatus = useUpdateReminderStatus();
  const deleteReminder = useDeleteReminder();
  const [reminderToDelete, setReminderToDelete] = useState<{
    id: string;
    recipient_email: string;
  } | null>(null);

  const filteredReminders = reminders.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'due') return r.status === 'pending' && r.days_since_sent >= r.reminder_days;
    return r.status === filter;
  });

  const stats = {
    pending: reminders.filter((r) => r.status === 'pending').length,
    due: dueReminders.length,
    sent: reminders.filter((r) => r.status === 'sent').length,
  };

  const handleCreate = async () => {
    if (!selectedEmail) {
      toast.error('Selecione um e-mail');
      return;
    }

    try {
      await createReminder.mutateAsync({
        trackingId: selectedEmail,
        reminderDays: parseInt(reminderDays),
      });
      toast.success('Lembrete criado com sucesso');
      setIsCreateOpen(false);
      setSelectedEmail('');
    } catch (error) {
      log.error('FollowUpTab: falha ao criar lembrete', error);
      toast.error('Erro ao criar lembrete');
    }
  };

  const handleMarkAsSent = async (id: string) => {
    try {
      await updateStatus.mutateAsync({ id, status: 'sent' });
      toast.success('Lembrete marcado como enviado');
    } catch (error) {
      log.error('FollowUpTab: falha ao atualizar lembrete', error);
      toast.error('Erro ao atualizar lembrete');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await updateStatus.mutateAsync({ id, status: 'cancelled' });
      toast.success('Lembrete cancelado');
    } catch (error) {
      log.error('FollowUpTab: falha ao cancelar lembrete', error);
      toast.error('Erro ao cancelar lembrete');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteReminder.mutateAsync(id);
      toast.success('Lembrete excluído');
    } catch (error) {
      log.error('FollowUpTab: falha ao excluir lembrete', error);
      toast.error('Erro ao excluir lembrete');
    }
  };

  const getStatusBadge = (status: string, daysSinceSent: number, reminderDays: number) => {
    const isDue = status === 'pending' && daysSinceSent >= reminderDays;

    if (isDue) {
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangle className="h-4 w-4" /> Vencido
        </Badge>
      );
    }

    switch (status) {
      case 'pending':
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-4 w-4" /> Pendente
          </Badge>
        );
      case 'sent':
        return (
          <Badge variant="success" className="gap-1">
            <CheckCircle className="h-4 w-4" /> Enviado
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge variant="outline" className="gap-1">
            <XCircle className="h-4 w-4" /> Cancelado
          </Badge>
        );
      case 'opened':
        return (
          <Badge variant="info" className="gap-1">
            <Mail className="h-4 w-4" /> Aberto
          </Badge>
        );
      default:
        return null;
    }
  };

  // Get emails that don't have a reminder yet
  const availableEmails = emails.filter(
    (email) => !reminders.some((r) => r.tracking_id === email.tracking_id && r.status === 'pending')
  );

  if (isError) {
    return (
      <div role="region" aria-label="FollowUpTab" className="space-y-6">
        <ErrorState
          title="Não foi possível carregar os lembretes"
          description="Verifique a conexão e tente de novo."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div role="region" aria-label="FollowUpTab" className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card role="article">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
            <CardTitle className="font-medium">Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">Aguardando acompanhamento</p>
          </CardContent>
        </Card>

        <Card className={stats.due > 0 ? 'border-destructive' : ''}>
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
            <CardTitle className="font-medium">Vencidos</CardTitle>
            <BellRing
              className={`h-4 w-4 ${stats.due > 0 ? 'text-destructive' : 'text-muted-foreground'}`}
            />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className={`text-2xl font-bold ${stats.due > 0 ? 'text-destructive' : ''}`}>
              {stats.due}
            </div>
            <p className="text-xs text-muted-foreground">Precisam de ação</p>
          </CardContent>
        </Card>

        <Card role="article">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
            <CardTitle className="font-medium">Enviados</CardTitle>
            <CheckCircle className="h-4 w-4 text-success-strong" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{stats.sent}</div>
            <p className="text-xs text-muted-foreground">Acompanhamentos realizados</p>
          </CardContent>
        </Card>
      </div>

      {/* Due Reminders Banner */}
      {stats.due > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            <BellRing className="h-4 w-4 text-destructive" />
            {stats.due} {stats.due === 1 ? 'email precisa' : 'emails precisam'} de acompanhamento!
          </p>
          <Button size="sm" variant="outline" onClick={() => setFilter('due')}>
            Ver vencidos
          </Button>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-full gap-2 sm:w-auto">
          <Select
            value={filter}
            onValueChange={(v) =>
              setFilter(v as 'all' | 'pending' | 'due' | 'opened' | 'sent' | 'cancelled')
            }
          >
            <SelectTrigger aria-label="Filtrar lembretes" className="w-full sm:w-40">
              <SelectValue placeholder="Filtrar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pending">Pendentes</SelectItem>
              <SelectItem value="due">Vencidos</SelectItem>
              <SelectItem value="opened">Abertos</SelectItem>
              <SelectItem value="sent">Enviados</SelectItem>
              <SelectItem value="cancelled">Cancelados</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Novo lembrete
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar lembrete de acompanhamento</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="followup-email" className="text-sm font-medium">
                  E-mail
                </Label>
                <Select value={selectedEmail} onValueChange={setSelectedEmail}>
                  <SelectTrigger id="followup-email">
                    <SelectValue placeholder="Selecione um e-mail" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableEmails.map((email) => (
                      <SelectItem key={email.tracking_id} value={email.tracking_id}>
                        {email.recipient_email} - {email.subject || 'Sem assunto'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="followup-reminder-days" className="text-sm font-medium">
                  Lembrar após (dias)
                </Label>
                <Select value={reminderDays} onValueChange={setReminderDays}>
                  <SelectTrigger id="followup-reminder-days">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 dia</SelectItem>
                    <SelectItem value="2">2 dias</SelectItem>
                    <SelectItem value="3">3 dias</SelectItem>
                    <SelectItem value="5">5 dias</SelectItem>
                    <SelectItem value="7">7 dias</SelectItem>
                    <SelectItem value="14">14 dias</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleCreate} className="w-full" disabled={createReminder.isPending}>
                {createReminder.isPending ? 'Criando...' : 'Criar Lembrete'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Reminders Table */}
      <Card role="article">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Destinatário</TableHead>
                <TableHead className="hidden md:table-cell">Assunto</TableHead>
                <TableHead className="hidden md:table-cell">Enviado</TableHead>
                <TableHead className="hidden md:table-cell">Lembrar após</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matchFirst<ReactNode>(
                [
                  [
                    isLoading,
                    () => (
                      <TableRow>
                        <TableCell colSpan={6} className="py-8 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Bell className="h-5 w-5 animate-spin text-primary" />
                            <span>Carregando lembretes...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ),
                  ],
                  [
                    filteredReminders.length === 0,
                    () => (
                      <TableRow>
                        <TableCell colSpan={6} className="py-0">
                          <EmptyState
                            type="followup"
                            title="Nenhum lembrete encontrado"
                            description="Configure lembretes automáticos para fazer acompanhamento nos momentos certos."
                            action={
                              <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
                                <Plus className="h-4 w-4" />
                                Criar Lembrete
                              </Button>
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ),
                  ],
                ],
                () =>
                  filteredReminders.map((reminder) => (
                    <TableRow key={reminder.id}>
                      <TableCell className="font-medium">
                        <div className="max-w-[150px] truncate sm:max-w-none">
                          {reminder.recipient_email}
                        </div>
                        <div className="max-w-[150px] truncate text-xs text-muted-foreground md:hidden">
                          {reminder.subject || 'Sem assunto'}
                        </div>
                      </TableCell>
                      <TableCell className="hidden max-w-[200px] truncate md:table-cell">
                        {reminder.subject || 'Sem assunto'}
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap md:table-cell">
                        {formatDistanceToNow(new Date(reminder.email_created_at), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap md:table-cell">
                        {reminder.reminder_days} {plural(reminder.reminder_days, 'dia', 'dias')}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(
                          reminder.status,
                          reminder.days_since_sent,
                          reminder.reminder_days
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {(() => {
                          const openAiSuggestion = () => {
                            setSelectedEmailForAI({
                              recipient_email: reminder.recipient_email,
                              subject: reminder.subject || 'Sem assunto',
                              days_since_sent: reminder.days_since_sent,
                              tracking_id: reminder.tracking_id,
                            });
                            setAiDialogOpen(true);
                          };
                          return (
                            <div className="flex items-center justify-end gap-1">
                              {reminder.status === 'pending' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  aria-label={`Marcar como enviado para ${reminder.recipient_email}`}
                                  onClick={() => handleMarkAsSent(reminder.id)}
                                >
                                  <CheckCircle className="mr-1 h-4 w-4" aria-hidden="true" />
                                  <span className="hidden sm:inline">Enviado</span>
                                </Button>
                              )}
                              <div className="hidden gap-1 md:flex">
                                {reminder.status === 'pending' && (
                                  <>
                                    <TooltipWrapper content="Sugestão de IA">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        aria-label={`Sugerir resposta com IA para ${reminder.recipient_email}`}
                                        onClick={openAiSuggestion}
                                        className="gap-1"
                                      >
                                        <Wand2 className="h-4 w-4" aria-hidden="true" />
                                      </Button>
                                    </TooltipWrapper>
                                    <TooltipWrapper content="Cancelar lembrete">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        aria-label={`Cancelar o lembrete de ${reminder.recipient_email}`}
                                        onClick={() => handleCancel(reminder.id)}
                                      >
                                        <XCircle className="h-4 w-4" aria-hidden="true" />
                                      </Button>
                                    </TooltipWrapper>
                                  </>
                                )}
                                <TooltipWrapper content="Excluir lembrete">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    aria-label={`Excluir o lembrete de ${reminder.recipient_email}`}
                                    onClick={() => setReminderToDelete(reminder)}
                                  >
                                    <Trash2
                                      className="h-4 w-4 text-destructive"
                                      aria-hidden="true"
                                    />
                                  </Button>
                                </TooltipWrapper>
                              </div>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="md:hidden"
                                    aria-label={`Mais ações do lembrete de ${reminder.recipient_email}`}
                                  >
                                    <MoreVertical className="h-4 w-4" aria-hidden="true" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {reminder.status === 'pending' && (
                                    <>
                                      <DropdownMenuItem onClick={openAiSuggestion}>
                                        <Wand2 className="mr-2 h-4 w-4" aria-hidden="true" />
                                        Sugestão de IA
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => handleCancel(reminder.id)}>
                                        <XCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                                        Cancelar lembrete
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                  <DropdownMenuItem
                                    onClick={() => setReminderToDelete(reminder)}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                                    Excluir lembrete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          );
                        })()}
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* AI Follow-up Dialog */}
      <AIFollowUpDialog
        open={aiDialogOpen}
        onOpenChange={setAiDialogOpen}
        email={selectedEmailForAI}
        onCreateReminder={async (trackingId) => {
          try {
            await createReminder.mutateAsync({
              trackingId,
              reminderDays: 3,
            });
          } catch (error) {
            log.error('FollowUpTab: falha ao criar lembrete rápido', error);
            toast.error('Erro ao criar lembrete');
          }
        }}
      />
      <ConfirmDialog
        open={!!reminderToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteReminder.isPending) setReminderToDelete(null);
        }}
        title={`Excluir o lembrete de ${reminderToDelete?.recipient_email ?? ''}?`}
        description="O lembrete some da sua lista. Não dá para desfazer."
        confirmLabel="Excluir lembrete"
        onConfirm={async () => {
          if (!reminderToDelete) return;
          const id = reminderToDelete.id;
          await handleDelete(id);
          setReminderToDelete(null);
        }}
        isLoading={deleteReminder.isPending}
      />
    </div>
  );
}

export const FollowUpTab = memo(FollowUpTabBase);
export default FollowUpTab;
