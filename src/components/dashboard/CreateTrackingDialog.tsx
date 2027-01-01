import { memo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createTracking,
  CreateTrackingRequest,
  CreateTrackingResponse,
} from '@/features/tracking/lib/tracking-api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Copy, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useUserPreferences } from '@/hooks/use-user-preferences';
import { useCreateReminder } from '@/hooks/use-follow-up-reminders';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { UnsavedChangesDialog } from '@/components/navigation/UnsavedChangesDialog';

interface CreateTrackingDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
}

function CreateTrackingDialogBase({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  trigger,
}: CreateTrackingDialogProps = {}) {
  const [internalOpen, setInternalOpen] = useState(false);

  // Support both controlled and uncontrolled modes
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;

  const [recipientEmail, setRecipientEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [links, setLinks] = useState('');
  const [result, setResult] = useState<CreateTrackingResponse | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { preferences } = useUserPreferences();
  const createReminder = useCreateReminder();

  const mutation = useMutation({
    mutationFn: createTracking,
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['tracked-emails'] });

      // Auto-create reminder if enabled in preferences
      if (preferences?.auto_reminder_enabled && preferences?.auto_reminder_days) {
        createReminder.mutate({
          trackingId: data.trackingId,
          reminderDays: preferences.auto_reminder_days,
        });
      }

      toast.success('Rastreamento criado!', {
        description: preferences?.auto_reminder_enabled
          ? `Pixel gerado e lembrete de ${preferences.auto_reminder_days} dias criado.`
          : 'O pixel de rastreamento foi gerado com sucesso.',
      });
    },
    onError: () => {
      toast.error('Erro', { description: 'Não foi possível criar o rastreamento.' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: CreateTrackingRequest = {
      recipientEmail,
      subject: subject || undefined,
      links: links ? links.split('\n').filter((l) => l.trim()) : undefined,
    };

    mutation.mutate(data);
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      toast.success('Copiado');
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error('Não foi possível copiar. Selecione o texto e use Ctrl+C.');
    }
  };

  const handleClose = () => {
    setOpen(false);
    setRecipientEmail('');
    setSubject('');
    setLinks('');
    setResult(null);
  };

  const guard = useUnsavedChanges({
    when: open && !result && (recipientEmail !== '' || subject !== '' || links !== ''),
  });

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setOpen(true);
      return;
    }
    guard.confirmClose(handleClose);
  };

  const defaultTrigger = (
    <Button className="gap-2">
      <Plus className="h-4 w-4" />
      Novo Rastreamento
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger !== null && <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>}
      <DialogContent
        role="dialog"
        aria-labelledby="dialog-title"
        className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-lg"
      >
        {!result ? (
          <form role="form" aria-label="Formulário de novo rastreamento" onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle id="dialog-title" className="text-lg sm:text-xl">
                Criar Novo Rastreamento
              </DialogTitle>
              <DialogDescription className="text-sm">
                Gere um pixel de rastreamento para monitorar aberturas de email.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email do Destinatário *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="destinatario@email.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject" className="text-sm font-medium">
                  Assunto do Email
                </Label>
                <Input
                  id="subject"
                  placeholder="Assunto do email"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="links" className="text-sm font-medium">
                  Links para Rastrear
                </Label>
                <p className="text-xs text-muted-foreground">Um link por linha</p>
                <Textarea
                  id="links"
                  placeholder="https://exemplo.com/pagina1&#10;https://exemplo.com/pagina2"
                  value={links}
                  onChange={(e) => setLinks(e.target.value)}
                  rows={3}
                  className="min-h-[80px]"
                />
              </div>
            </div>

            <DialogFooter className="flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                size="touch"
                onClick={handleClose}
                className="w-full sm:w-auto"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="touch"
                disabled={mutation.isPending}
                className="w-full sm:w-auto"
              >
                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar Rastreamento
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle id="dialog-title" className="text-lg sm:text-xl">
                Rastreamento Criado!
              </DialogTitle>
              <DialogDescription className="text-sm">
                Use o código HTML abaixo no corpo do seu email.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium" htmlFor="tracking-pixel-html">
                  Código do pixel
                </Label>
                <p className="text-xs text-muted-foreground">Cole no corpo do email</p>
                <div className="flex gap-2">
                  <Textarea
                    id="tracking-pixel-html"
                    value={result.pixelHtml}
                    readOnly
                    aria-label="Código do pixel"
                    className="min-h-[60px] font-mono text-xs"
                    rows={2}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Copiar código de rastreamento"
                    onClick={() => handleCopy(result.pixelHtml, 'html')}
                    className="shrink-0 self-start"
                  >
                    {copied === 'html' ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {(result.wrappedLinks ?? []).length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium" htmlFor={`tracking-wrapped-links-${result.trackingId}`}>
                  Links Rastreados
                </Label>
                  <div
                    id={`tracking-wrapped-links-${result.trackingId}`}
                    className="max-h-32 space-y-2 overflow-y-auto"
                  >
                    {(result.wrappedLinks ?? []).map((link) => (
                      <div key={link.linkId} className="flex items-center gap-2">
                        <Input
                          value={link.wrapped}
                          readOnly
                          aria-label={`Link rastreado ${link.original}`}
                          className="h-10 flex-1 font-mono text-xs"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label={`Copiar link ${link.original}`}
                          onClick={() => handleCopy(link.wrapped, link.linkId)}
                          className="shrink-0"
                        >
                          {copied === link.linkId ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-sm font-medium" htmlFor="tracking-id-value">
                  ID do rastreamento
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="tracking-id-value"
                    value={result.trackingId}
                    readOnly
                    aria-label="ID do rastreamento"
                    className="h-11 font-mono text-xs sm:text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Copiar ID do rastreamento"
                    onClick={() => handleCopy(result.trackingId, 'id')}
                    className="shrink-0"
                  >
                    {copied === 'id' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>

            <DialogFooter className="flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                size="touch"
                onClick={handleClose}
                className="w-full sm:w-auto"
              >
                Fechar
              </Button>
              <Button
                type="button"
                size="touch"
                onClick={() => handleCopy(result.pixelHtml, 'pixel')}
                className="w-full gap-2 sm:w-auto"
              >
                {copied === 'pixel' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied === 'pixel' ? 'Copiado' : 'Copiar pixel'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>

      <UnsavedChangesDialog
        open={guard.isBlocked}
        onConfirm={guard.discard}
        onCancel={guard.keepEditing}
        description="O formulário tem dados que ainda não foram salvos. Se sair agora, eles serão perdidos."
      />
    </Dialog>
  );
}

export const CreateTrackingDialog = memo(CreateTrackingDialogBase);
