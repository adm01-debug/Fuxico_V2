// =============================================================================
// FUXICO - Painel de lembretes de follow-up vencidos
//
// Consome a RPC `get_due_reminders`, que devolve os lembretes pendentes cujo
// e-mail ainda nao teve abertura e cujo prazo (reminder_days) venceu.
// =============================================================================

import { useState } from 'react';
import { BellRing, Check, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TooltipWrapper } from '@/components/ui/tooltip-wrapper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { toast } from 'sonner';
import {
  useDueReminders,
  useUpdateReminderStatus,
  useDeleteReminder,
} from '@/hooks/use-follow-up-reminders';

interface DueReminderRow {
  id: string;
  tracking_id: string;
  reminder_days: number;
  recipient_email: string | null;
  subject: string | null;
  created_at: string;
}

function daysSince(value: string): number {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 0;
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
}

export function FollowUpRemindersCard() {
  const { data, isLoading } = useDueReminders();
  const updateStatus = useUpdateReminderStatus();
  const deleteReminder = useDeleteReminder();
  const [open, setOpen] = useState(false);

  const reminders = (data ?? []) as DueReminderRow[];

  if (isLoading || reminders.length === 0) return null;

  const handleMarkSeen = async (id: string) => {
    try {
      await updateStatus.mutateAsync({ id, status: 'sent' });
      toast.success('Lembrete marcado como visto');
    } catch (error) {
      toast.error('Nao foi possivel atualizar o lembrete', {
        description: error instanceof Error ? error.message : undefined,
      });
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await deleteReminder.mutateAsync(id);
      toast.success('Lembrete removido');
    } catch (error) {
      toast.error('Nao foi possivel remover o lembrete', {
        description: error instanceof Error ? error.message : undefined,
      });
    }
  };

  return (
    <Card className="mx-4 mt-4 border-primary/30 bg-primary/5" data-testid="follow-up-reminders">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CardHeader className="flex h-12 items-center justify-between space-y-0 px-4 py-0">
          <CardTitle className="flex items-center gap-2 font-semibold">
            <BellRing className="h-4 w-4 text-primary" aria-hidden="true" />
            Lembretes vencidos ({reminders.length})
          </CardTitle>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" aria-expanded={open}>
              {open ? 'Ocultar' : 'Ver lembretes'}
            </Button>
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="px-4 pb-3 pt-0">
            <ul className="max-h-64 divide-y divide-border/60 overflow-y-auto">
              {reminders.map((reminder) => (
                <li
                  key={reminder.id}
                  className="flex items-center justify-between gap-3 py-2"
                  data-testid={`reminder-${reminder.id}`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {reminder.subject || 'Sem assunto'}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {reminder.recipient_email ?? 'Destinatario desconhecido'} &middot;{' '}
                      {daysSince(reminder.created_at)} dias sem abertura (alerta em{' '}
                      {reminder.reminder_days} dias)
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-1">
                    <TooltipWrapper content="Marcar como visto">
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Marcar o lembrete de ${reminder.subject || 'e-mail'} como visto`}
                        disabled={updateStatus.isPending}
                        onClick={() => void handleMarkSeen(reminder.id)}
                      >
                        {updateStatus.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        )}
                      </Button>
                    </TooltipWrapper>
                    <TooltipWrapper content="Remover lembrete">
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Remover o lembrete de ${reminder.subject || 'e-mail'}`}
                        disabled={deleteReminder.isPending}
                        onClick={() => void handleRemove(reminder.id)}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </TooltipWrapper>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

export default FollowUpRemindersCard;
