import { memo, useState, type ReactNode } from 'react';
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
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { AIFollowUpDialog } from './AIFollowUpDialog';
import { ConfirmDialog } from './ConfirmDialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { log } from '@/lib/logger';
import { matchFirst } from '@/lib/variant';
import { plural } from '@/lib/br-formats';
import { Pagination } from '@/components/ui/pagination';

const PAGE_SIZE = 20;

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
  const [page, setPage] = useState(1);
  const [reminderToDelete, setReminderToDelete] = useState<{ id: string; recipient_email: string } | null>(null);

  const { data: reminders = [], isLoading, isError, refetch } = useFollowUpReminders();
  const { data: dueReminders = [] } = useDueReminders();
  const { data: emails = [] } = useTrackedEmails({});
  const createReminder = useCreateReminder();
  const updateStatus = useUpdateReminderStatus();
  const deleteReminder = useDeleteReminder();

  const filteredReminders = reminders.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'due') return r.status === 'pending' && r.days_since_sent >= r.reminder_days;
    return r.status === filter;
  });
  const pageStart = (page - 1) * PAGE_SIZE;
  const pageItems = filteredReminders.slice(pageStart, pageStart + PAGE_SIZE);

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
      <ErrorState
        title="Não foi possível carregar os lembretes de acompanhamento"
        description="Verifique a conexão e tente de novo."
        onRetry={() => refetch()}
      />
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
            {stats.due} {stats.due === 1 ? 'e-mail precisa' : 'e-mails precisam'} de acompanhamento!
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setFilter('due');
              setPage(1);
            }}
          >
            Ver vencidos
          </Button>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Select
            value={filter}
            onValueChange={(v) => {
              setFilter(v as 'all' | 'pending' | 'due' | 'opened' | 'sent' | 'cancelled');
              setPage(1);
            }}
          >
            <SelectTrigger className="w-40">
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
                <label className="text-sm font-medium">E-mail</label>
                <Select value={selectedEmail} onValueChange={setSelectedEmail}>
                  <SelectTrigger>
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
                <label className="text-sm font-medium">Lembrar após (dias)</label>
                <Select value={reminderDays} onValueChange={setReminderDays}>
                  <SelectTrigger>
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
                {createReminder.isPending ? 'Criando...' : 'Criar lembrete'}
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
                <TableHead className="hidden lg:table-cell">Lembrar após</TableHead>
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
                  pageItems.map((reminder) => (
                    <TableRow key={reminder.id}>
                      <TableCell className="font-medium">
                        <span className="block max-w-[150px] truncate md:max-w-none">
                          {reminder.recipient_email}
                        </span>
                        <span className="block truncate text-xs font-normal text-muted-foreground md:hidden">
                          {reminder.subject || 'Sem assunto'}
                        </span>
                      </TableCell>
                      <TableCell className="hidden max-w-[200px] truncate md:table-cell">
                        {reminder.subject || 'Sem assunto'}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {formatDistanceToNow(new Date(reminder.email_created_at), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{plural(reminder.reminder_days, 'dia', 'dias')}</TableCell>
                      <TableCell>
                        {getStatusBadge(
                          reminder.status,
                          reminder.days_since_sent,
                          reminder.reminder_days
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {reminder.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedEmailForAI({
                                    recipient_email: reminder.recipient_email,
                                    subject: reminder.subject || 'Sem assunto',
                                    days_since_sent: reminder.days_since_sent,
                                    tracking_id: reminder.tracking_id,
                                  });
                                  setAiDialogOpen(true);
                                }}
                                title="Sugestão de IA"
                                className="gap-1"
                              >
                                <Wand2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleMarkAsSent(reminder.id)}
                                title="Marcar como enviado"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCancel(reminder.id)}
                                title="Cancelar"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setReminderToDelete(reminder)}
                            title={'Excluir lembrete ' + reminder.recipient_email}
                            disabled={deleteReminder.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
          {filteredReminders.length > PAGE_SIZE && (
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={filteredReminders.length}
              onPageChange={setPage}
            />
          )}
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
        onOpenChange={(open) => { if (!open && !deleteReminder.isPending) setReminderToDelete(null); }}
        title={'Excluir o lembrete de ' + (reminderToDelete?.recipient_email ?? '') + '?'}
        description='O lembrete deixa de aparecer na lista.'
        confirmLabel='Excluir lembrete'
        variant='danger'
        isLoading={deleteReminder.isPending}
        onConfirm={async () => {
          if (!reminderToDelete) return;
          try {
            await deleteReminder.mutateAsync(reminderToDelete.id);
            toast.success('Lembrete excluído');
            setReminderToDelete(null);
          } catch (error) {
            log.error('FollowUpTab: falha ao excluir lembrete', error);
            toast.error('Erro ao excluir lembrete');
          }
        }}
      />
    </div>
  );
}

export const FollowUpTab = memo(FollowUpTabBase);
export default FollowUpTab;
