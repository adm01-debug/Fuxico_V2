import { memo, useId, useState } from 'react';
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

import { plural } from '@/lib/br-formats';
// Devolve a mensagem de erro do primeiro link invalido (ou null quando todos servem).
function findInvalidLink(raw: string): string | null {
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  for (let i = 0; i < lines.length; i += 1) {
    let ok = false;
    try {
      const url = new URL(lines[i]);
      ok = url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      // URL invalida: cai no erro abaixo
    }
    if (!ok) {
      return `Linha ${i + 1} não é um link válido. Use https://…`;
    }
  }
  return null;
}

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
  const pixelCodeId = useId();
  const wrappedLinksId = useId();
  const trackingIdValueId = useId();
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
  const [linksError, setLinksError] = useState<string | null>(null);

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
          ? `Pixel gerado e lembrete de ${plural(preferences.auto_reminder_days, 'dia', 'dias')} criado.`
          : 'O pixel de rastreamento foi gerado com sucesso.',
      });
    },
    onError: () => {
      toast.error(
        'Não foi possível criar o rastreamento. Seus dados continuam aqui: tente de novo.'
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const invalidLink = findInvalidLink(links);
    if (invalidLink) {
      setLinksError(invalidLink);
      setLinks('');
      return;
    }
    setLinksError(null);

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
      setTimeout(() => setCopied(null), 2000);
      toast.success('Copiado');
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
    setLinksError(null);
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
              <DialogTitle id="dialog-title" className="text-lg">
                Criar Novo Rastreamento
              </DialogTitle>
              <DialogDescription className="text-sm">
                Gere um pixel de rastreamento para monitorar aberturas de email.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  E-mail do destinatário *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="destinatario@email.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  required
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject" className="text-sm font-medium">
                  Assunto do e-mail
                </Label>
                <Input
                  id="subject"
                  placeholder="Assunto do email"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="links" className="text-sm font-medium">
                  Links para rastrear (opcional)
                </Label>
                <p className="text-xs text-muted-foreground">Um link por linha</p>
                <Textarea
                  id="links"
                  placeholder="https://exemplo.com/pagina1&#10;https://exemplo.com/pagina2"
                  value={links}
                  onChange={(e) => {
                    setLinks(e.target.value);
                    if (linksError) setLinksError(null);
                  }}
                  rows={3}
                  aria-invalid={linksError ? true : undefined}
                  aria-describedby={linksError ? 'links-error' : undefined}
                  className="min-h-[80px]"
                />
                {linksError && (
                  <p id="links-error" role="alert" className="text-xs text-destructive-strong">
                    {linksError}
                  </p>
                )}
              </div>
            </div>

            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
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
                {mutation.isPending ? 'Criando…' : 'Criar rastreamento'}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle id="dialog-title" className="text-lg">
                Rastreamento Criado!
              </DialogTitle>
              <DialogDescription className="text-sm">
                Use o código HTML abaixo no corpo do seu email.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor={pixelCodeId} className="text-sm font-medium">Código do pixel</Label>
                <p className="text-xs text-muted-foreground">Cole no corpo do email</p>
                <div className="flex gap-2">
                  <Textarea
                    id={pixelCodeId}
                    value={result.pixelHtml}
                    readOnly
                    className="min-h-[60px] font-mono text-xs"
                    rows={2}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleCopy(result.pixelHtml, 'html')}
                    className="h-10 w-10 shrink-0 self-start"
                    aria-label="Copiar pixel"
                    title="Copiar pixel"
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
                  <Label htmlFor={wrappedLinksId} className="text-sm font-medium">Links Rastreados</Label>
                  <div className="max-h-32 space-y-2 overflow-y-auto">
                    {(result.wrappedLinks ?? []).map((link, index) => (
                      <div key={link.linkId} className="flex items-center gap-2">
                        <Input
                          id={index === 0 ? wrappedLinksId : undefined}
                          value={link.wrapped}
                          readOnly
                          aria-label={`Link rastreado ${link.original ?? ''}`.trim()}
                          className="h-10 flex-1 font-mono text-xs"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => handleCopy(link.wrapped, link.linkId)}
                          className="h-10 w-10 shrink-0"
                          aria-label={'Copiar link ' + (link.original ?? '')}
                          title="Copiar link"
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
                <Label htmlFor={trackingIdValueId} className="text-sm font-medium">ID do rastreamento</Label>
                <div className="flex gap-2">
                  <Input
                    id={trackingIdValueId}
                    value={result.trackingId}
                    readOnly
                    className="h-10 font-mono text-xs sm:text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleCopy(result.trackingId, 'id')}
                    className="h-10 w-10 shrink-0"
                    aria-label="Copiar ID"
                    title="Copiar ID"
                  >
                    {copied === 'id' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>

            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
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
                onClick={() => handleCopy(result.pixelHtml, 'html')}
                className="w-full gap-2 sm:w-auto"
              >
                {copied === 'html' ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copiar pixel
                  </>
                )}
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
