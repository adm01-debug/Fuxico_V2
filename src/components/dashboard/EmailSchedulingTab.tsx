import { memo, useState } from 'react';
import { format, formatDistanceToNow, isPast } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Clock,
  Plus,
  Mail,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Send,
  Trash2,
  Ban,
  Loader2,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  useScheduledEmails,
  useCreateScheduledEmail,
  useCancelScheduledEmail,
  useDeleteScheduledEmail,
  CreateScheduledEmail,
} from '@/hooks/use-scheduled-emails';
import { Pagination } from '@/components/ui/pagination';

const PAGE_SIZE = 20;

function getStatusBadge(status: string, scheduledAt: string) {
  const isOverdue = isPast(new Date(scheduledAt)) && status === 'pending';

  if (isOverdue) {
    return (
      <Badge variant="destructive" className="gap-1">
        <AlertCircle className="h-4 w-4" />
        Atrasado
      </Badge>
    );
  }

  switch (status) {
    case 'pending':
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-4 w-4" />
          Agendado
        </Badge>
      );
    case 'sent':
      return (
        <Badge variant="success" className="gap-1">
          <CheckCircle2 className="h-4 w-4" />
          Enviado
        </Badge>
      );
    case 'cancelled':
      return (
        <Badge variant="outline" className="gap-1">
          <XCircle className="h-4 w-4" />
          Cancelado
        </Badge>
      );
    case 'failed':
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertCircle className="h-4 w-4" />
          Falhou
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function CreateEmailDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createEmail = useCreateScheduledEmail();
  const [formData, setFormData] = useState<CreateScheduledEmail>({
    recipient_email: '',
    sender_email: '',
    subject: '',
    body: '',
    scheduled_at: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.recipient_email || !formData.subject || !formData.scheduled_at) {
      return;
    }

    await createEmail.mutateAsync(formData);
    onOpenChange(false);
    setFormData({
      recipient_email: '',
      sender_email: '',
      subject: '',
      body: '',
      scheduled_at: '',
    });
  };

  // Get min datetime for the input (now + 5 minutes)
  const minDatetime = new Date(Date.now() + 5 * 60 * 1000).toISOString().slice(0, 16);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Agendar Novo Email
          </DialogTitle>
          <DialogDescription>
            Configure os detalhes do email que será enviado na data e hora programadas.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          role="region"
          aria-label="EmailSchedulingTab"
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="recipient">Destinatário *</Label>
              <Input
                id="recipient"
                type="email"
                placeholder="email@exemplo.com"
                value={formData.recipient_email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, recipient_email: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sender">Remetente</Label>
              <Input
                id="sender"
                type="email"
                placeholder="seu@email.com"
                value={formData.sender_email || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, sender_email: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Assunto *</Label>
            <Input
              id="subject"
              placeholder="Assunto do email"
              value={formData.subject}
              onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="body">Corpo do Email</Label>
            <Textarea
              id="body"
              placeholder="Conteúdo do email..."
              rows={4}
              value={formData.body || ''}
              onChange={(e) => setFormData((prev) => ({ ...prev, body: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduledAt" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Data e Hora do Envio *
            </Label>
            <Input
              id="scheduledAt"
              type="datetime-local"
              min={minDatetime}
              value={formData.scheduled_at}
              onChange={(e) => setFormData((prev) => ({ ...prev, scheduled_at: e.target.value }))}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createEmail.isPending}>
              {createEmail.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Agendando...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Agendar Email
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EmailSchedulingTabBase() {
  const { data: emails, isLoading, error } = useScheduledEmails();
  const cancelEmail = useCancelScheduledEmail();
  const deleteEmail = useDeleteScheduledEmail();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageStart = (page - 1) * PAGE_SIZE;
  const pageItems = (emails ?? []).slice(pageStart, pageStart + PAGE_SIZE);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error) {
    return (
      <Card role="article">
        <CardContent className="p-8 text-center text-muted-foreground">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 opacity-50" />
          <p>Erro ao carregar emails agendados</p>
        </CardContent>
      </Card>
    );
  }

  const pendingEmails = emails?.filter((e) => e.status === 'pending') || [];
  const sentEmails = emails?.filter((e) => e.status === 'sent') || [];
  const failedEmails = emails?.filter((e) => e.status === 'failed') || [];
  const cancelledEmails = emails?.filter((e) => e.status === 'cancelled') || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        role="region"
        aria-label="EmailSchedulingTab"
        className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <p className="text-sm text-muted-foreground">
            Agende emails para serem enviados em datas futuras
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Agendar Email
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card role="article">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Agendados</p>
                <p className="text-2xl font-bold tabular-nums">{pendingEmails.length}</p>
              </div>
              <div className="rounded-lg bg-primary/10 p-2">
                <Clock className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card role="article">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Enviados</p>
                <p className="text-2xl font-bold tabular-nums">{sentEmails.length}</p>
              </div>
              <div className="rounded-lg bg-success/10 p-2">
                <CheckCircle2 className="h-5 w-5 text-success-strong" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card role="article">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Falharam</p>
                <p
                  className={
                    'text-2xl font-bold tabular-nums' +
                    (failedEmails.length > 0 ? ' text-destructive-strong' : '')
                  }
                >
                  {failedEmails.length}
                </p>
              </div>
              <div className="rounded-lg bg-destructive/10 p-2">
                <AlertCircle className="h-5 w-5 text-destructive-strong" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card role="article">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Cancelados</p>
                <p className="text-2xl font-bold tabular-nums">{cancelledEmails.length}</p>
              </div>
              <div className="rounded-lg bg-muted p-2">
                <XCircle className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Email List */}
      <Card role="article">
        <CardContent className="p-0">
          {emails?.length === 0 ? (
            <div className="py-12 text-center">
              <Mail className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">Nenhum email agendado</h3>
              <p className="mb-4 text-muted-foreground">
                Clique em "Agendar Email" para criar seu primeiro agendamento.
              </p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Agendar Email
              </Button>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Destinatário</TableHead>
                    <TableHead>Assunto</TableHead>
                    <TableHead>Agendado para</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageItems.map((email) => (
                    <TableRow key={email.id}>
                      <TableCell>
                        <div
                          className="max-w-xs truncate font-medium"
                          title={email.recipient_email}
                        >
                          {email.recipient_email}
                        </div>
                        {email.sender_email && email.sender_email !== email.recipient_email && (
                          <div
                            className="max-w-xs truncate text-xs text-muted-foreground"
                            title={email.sender_email}
                          >
                            De: {email.sender_email}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={email.subject}>
                          {email.subject}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap tabular-nums">
                        <div className="text-sm">
                          {format(new Date(email.scheduled_at), "dd/MM/yyyy 'às' HH:mm", {
                            locale: ptBR,
                          })}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(email.scheduled_at), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(email.status, email.scheduled_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {email.status === 'pending' && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Ban className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Cancelar agendamento?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    O email não será enviado. Esta ação pode ser desfeita agendando
                                    novamente.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Voltar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => cancelEmail.mutate(email.id)}
                                    disabled={cancelEmail.isPending}
                                  >
                                    Cancelar Envio
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Excluir email?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta ação não pode ser desfeita. O registro será removido
                                  permanentemente.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteEmail.mutate(email.id)}
                                  disabled={deleteEmail.isPending}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={emails?.length ?? 0}
                onPageChange={setPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <CreateEmailDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
    </div>
  );
}

export const EmailSchedulingTab = memo(EmailSchedulingTabBase);
export default EmailSchedulingTab;
