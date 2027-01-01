import React, { useState } from 'react';
import { formatDateTime } from '@/lib/br-formats';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  UserPlus,
  MoreVertical,
  Pause,
  Play,
  XCircle,
  Clock,
  CheckCircle,
  MessageSquare,
  AlertTriangle,
  Users,
} from 'lucide-react';
import {
  SequenceEnrollment,
  useEnrollContact,
  useCancelEnrollment,
  useUpdateEnrollment,
} from '@/features/sequences/hooks/useEmailSequences';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ConfirmDialog } from '../ConfirmDialog';

interface SequenceEnrollmentsProps {
  enrollments: SequenceEnrollment[];
  sequenceId: string;
  totalSteps: number;
}

const statusConfig: Record<
  SequenceEnrollment['status'],
  {
    label: string;
    variant: 'default' | 'secondary' | 'destructive' | 'outline';
    icon: React.ReactNode;
  }
> = {
  active: { label: 'Ativo', variant: 'default', icon: <Play className="h-4 w-4" /> },
  paused: { label: 'Pausado', variant: 'outline', icon: <Pause className="h-4 w-4" /> },
  completed: { label: 'Completo', variant: 'secondary', icon: <CheckCircle className="h-4 w-4" /> },
  replied: { label: 'Respondeu', variant: 'default', icon: <MessageSquare className="h-4 w-4" /> },
  bounced: {
    label: 'Devolvido',
    variant: 'destructive',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  unsubscribed: {
    label: 'Descadastrou',
    variant: 'destructive',
    icon: <XCircle className="h-4 w-4" />,
  },
  cancelled: { label: 'Cancelado', variant: 'secondary', icon: <XCircle className="h-4 w-4" /> },
};

export function SequenceEnrollments({
  enrollments,
  sequenceId,
  totalSteps,
}: SequenceEnrollmentsProps) {
  const [isEnrollDialogOpen, setIsEnrollDialogOpen] = useState(false);
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [enrollmentToCancel, setEnrollmentToCancel] = useState<SequenceEnrollment | null>(null);

  const enrollContact = useEnrollContact();
  const cancelEnrollment = useCancelEnrollment();
  const updateEnrollment = useUpdateEnrollment();

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    await enrollContact.mutateAsync({
      sequenceId,
      contactEmail: newContactEmail,
      contactName: newContactName || undefined,
    });
    setNewContactEmail('');
    setNewContactName('');
    setIsEnrollDialogOpen(false);
  };

  const handlePauseResume = async (enrollment: SequenceEnrollment) => {
    await updateEnrollment.mutateAsync({
      id: enrollment.id,
      status: enrollment.status === 'paused' ? 'active' : 'paused',
    });
  };

  const handleCancel = async (enrollment: SequenceEnrollment) => {
    await cancelEnrollment.mutateAsync({
      id: enrollment.id,
      sequenceId,
    });
  };

  const activeCount = enrollments.filter((e) => e.status === 'active').length;
  const completedCount = enrollments.filter((e) => e.status === 'completed').length;
  const repliedCount = enrollments.filter((e) => e.status === 'replied').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{enrollments.length}</span>
            <span className="text-muted-foreground">inscritos</span>
          </div>
          <Badge variant="outline">{activeCount} ativos</Badge>
          <Badge variant="secondary">{completedCount} completos</Badge>
          <Badge variant="default">{repliedCount} respostas</Badge>
        </div>
        <Button onClick={() => setIsEnrollDialogOpen(true)}>
          <UserPlus className="mr-2 h-4 w-4" />
          Inscrever Contato
        </Button>
      </div>

      {enrollments.length === 0 ? (
        <Card className="p-8 text-center">
          <UserPlus className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h3 className="mb-2 text-lg font-medium">Nenhum contato inscrito</h3>
          <p className="mb-4 text-muted-foreground">
            Inscreva contatos para iniciar a sequência de follow-ups automatizados.
          </p>
          <Button onClick={() => setIsEnrollDialogOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Inscrever Primeiro Contato
          </Button>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contato</TableHead>
                <TableHead className="hidden md:table-cell">Progresso</TableHead>
                <TableHead className="hidden md:table-cell">Próximo Envio</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Inscrito</TableHead>
                <TableHead className="w-[50px]"><span className="sr-only">Ações</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.map((enrollment) => {
                const status = statusConfig[enrollment.status];
                return (
                  <TableRow key={enrollment.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {enrollment.contact_name || enrollment.contact_email}
                        </p>
                        {enrollment.contact_name && (
                          <p className="text-sm text-muted-foreground">
                            {enrollment.contact_email}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground md:hidden">
                          {enrollment.current_step}/{totalSteps} etapas
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 rounded-full bg-muted">
                          <div
                            className="h-2 rounded-full bg-primary transition-all"
                            style={{
                              width: `${totalSteps > 0 ? (enrollment.current_step / totalSteps) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {enrollment.current_step}/{totalSteps}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {enrollment.next_step_at && enrollment.status === 'active' ? (
                        <div className="flex items-center gap-1 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          {formatDateTime(enrollment.next_step_at)}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant} className="gap-1">
                        {status.icon}
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                      {formatDistanceToNow(new Date(enrollment.enrolled_at), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            aria-label={`Ações de ${enrollment.contact_name || enrollment.contact_email}`}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-popover">
                          {(enrollment.status === 'active' || enrollment.status === 'paused') && (
                            <DropdownMenuItem onClick={() => handlePauseResume(enrollment)}>
                              {enrollment.status === 'paused' ? (
                                <>
                                  <Play className="mr-2 h-4 w-4" />
                                  Retomar
                                </>
                              ) : (
                                <>
                                  <Pause className="mr-2 h-4 w-4" />
                                  Pausar
                                </>
                              )}
                            </DropdownMenuItem>
                          )}
                          {enrollment.status !== 'cancelled' &&
                            enrollment.status !== 'completed' && (
                              <DropdownMenuItem
                                onClick={() => setEnrollmentToCancel(enrollment)}
                                className="text-destructive"
                              >
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancelar
                              </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={isEnrollDialogOpen} onOpenChange={setIsEnrollDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Inscrever Contato na Sequência</DialogTitle>
            <DialogDescription>
              O contato receberá automaticamente os emails da sequência conforme as etapas
              configuradas.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEnroll}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email do Contato *</Label>
                <Input
                  id="email"
                  type="email"
                  value={newContactEmail}
                  onChange={(e) => setNewContactEmail(e.target.value)}
                  placeholder="contato@empresa.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Nome (opcional)</Label>
                <Input
                  id="name"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="Nome do contato"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEnrollDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                type="submit"
                loading={enrollContact.isPending}
                disabled={!newContactEmail || enrollContact.isPending}
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Inscrever
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!enrollmentToCancel}
        onOpenChange={(open) => {
          if (!open && !cancelEnrollment.isPending) setEnrollmentToCancel(null);
        }}
        title={`Cancelar a inscrição de ${enrollmentToCancel?.contact_email ?? ''}?`}
        description="Os próximos e-mails desta sequência não serão enviados para este contato."
        confirmLabel="Cancelar inscrição"
        cancelLabel="Manter"
        onConfirm={async () => {
          if (!enrollmentToCancel) return;
          await handleCancel(enrollmentToCancel);
          setEnrollmentToCancel(null);
        }}
        isLoading={cancelEnrollment.isPending}
      />
    </div>
  );
}
