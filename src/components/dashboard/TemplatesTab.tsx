import { memo, useState } from 'react';
import { plural } from '@/lib/br-formats';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TooltipWrapper } from '@/components/ui/tooltip-wrapper';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Copy, Plus, Trash2, Eye, Check, Loader2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { useEmailTemplates, type EmailTemplate } from '@/hooks/use-email-templates';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { createTracking } from '@/features/tracking/lib/tracking-api';
import { extractTrackableLinks, injectTracking } from '@/features/tracking/lib/render-tracking';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { UnsavedChangesDialog } from '@/components/navigation/UnsavedChangesDialog';
import { ErrorState } from '@/components/ui/error-state';
import { ConfirmDialog } from './ConfirmDialog';

const EMPTY_TEMPLATE = { name: '', subject: '', body: '', category: 'Geral' };

function isValidEmail(value: string): boolean {
  const at = value.indexOf('@');
  if (at <= 0 || at !== value.lastIndexOf('@')) return false;
  const domain = value.slice(at + 1);
  const dot = domain.indexOf('.');
  return dot > 0 && dot < domain.length - 1 && !/\s/.test(value);
}

function TemplatesTabBase() {
  const {
    templates,
    isLoading,
    error: templatesError,
    refetch: refetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    incrementUsage,
  } = useEmailTemplates();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<(typeof templates)[0] | null>(null);
  const [isPreparing, setIsPreparing] = useState<string | null>(null);
  const [newTemplate, setNewTemplate] = useState(EMPTY_TEMPLATE);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_TEMPLATE);
  const [copyTemplate, setCopyTemplate] = useState<EmailTemplate | null>(null);
  const [copyEmail, setCopyEmail] = useState('');
  const copyEmailValid = isValidEmail(copyEmail.trim());

  const closeCopy = () => {
    if (isPreparing !== null) return;
    setCopyTemplate(null);
    setCopyEmail('');
  };

  const createIsDirty = Object.entries(newTemplate).some(
    ([key, value]) => value !== EMPTY_TEMPLATE[key as keyof typeof EMPTY_TEMPLATE]
  );
  const editIsDirty =
    editingTemplate !== null &&
    (editForm.name !== editingTemplate.name ||
      editForm.subject !== editingTemplate.subject ||
      editForm.body !== editingTemplate.body ||
      editForm.category !== editingTemplate.category);

  const createGuard = useUnsavedChanges({ when: isCreateOpen && createIsDirty });
  const editGuard = useUnsavedChanges({ when: editIsDirty });

  const closeCreate = () => {
    createGuard.confirmClose(() => {
      setNewTemplate(EMPTY_TEMPLATE);
      setIsCreateOpen(false);
    });
  };

  const closeEdit = () => {
    editGuard.confirmClose(() => {
      setEditingTemplate(null);
      setEditForm(EMPTY_TEMPLATE);
    });
  };

  const handleOpenEdit = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setEditForm({
      name: template.name,
      subject: template.subject,
      body: template.body,
      category: template.category,
    });
  };

  const handleUpdateTemplate = async () => {
    if (!editingTemplate) return;
    if (!editForm.name.trim() || !editForm.subject.trim() || !editForm.body.trim()) {
      toast.error('Preencha todos os campos');
      return;
    }
    try {
      await updateTemplate.mutateAsync({ id: editingTemplate.id, ...editForm });
      setEditingTemplate(null);
      setEditForm(EMPTY_TEMPLATE);
    } catch {
      // erro já notificado pelo hook
    }
  };

  const handleCopyTemplate = async (template: (typeof templates)[0]) => {
    const recipient = copyEmail.trim();
    if (!isValidEmail(recipient)) return;
    setIsPreparing(template.id);
    try {
      const links = extractTrackableLinks(template.body);
      const tracking = await createTracking({
        recipientEmail: recipient,
        subject: template.subject,
        links,
        metadata: { template_id: template.id, source: 'templates-tab' },
      });

      const linkMap: Record<string, string> = {};
      for (const w of tracking.wrappedLinks) linkMap[w.original] = w.linkId;

      const baseUrl = window.location.origin;
      const bodyWithTracking = injectTracking(template.body, {
        trackingId: tracking.trackingId,
        baseUrl,
        linkMap,
      });

      await navigator.clipboard.writeText(bodyWithTracking);
      incrementUsage.mutate(template.id);
      setCopyTemplate(null);
      setCopyEmail('');
      toast.success('Modelo copiado. Cole no seu e-mail.', {
        description: `Pixel /api/public/track/open.gif + ${links.length} ${plural(links.length, 'link reescrito', 'links reescritos')}.`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha ao preparar tracking';
      toast.error('Não foi possível preparar o modelo', { description: message });
    } finally {
      setIsPreparing(null);
    }
  };

  const handleCreateTemplate = async () => {
    if (!newTemplate.name || !newTemplate.subject || !newTemplate.body) {
      toast.error('Preencha todos os campos');
      return;
    }

    await createTemplate.mutateAsync(newTemplate);
    setNewTemplate(EMPTY_TEMPLATE);
    setIsCreateOpen(false);
  };

  const handleDeleteTemplate = (id: string) => {
    deleteTemplate.mutate(id);
  };

  const [templateToDelete, setTemplateToDelete] = useState<(typeof templates)[0] | null>(null);

  const handlePreview = (template: (typeof templates)[0]) => {
    setSelectedTemplate(template);
    setIsPreviewOpen(true);
  };

  const categories = [...new Set(templates.map((t) => t.category))];

  if (templatesError) {
    return (
      <div className="space-y-6">
        <ErrorState
          title="Não foi possível carregar os modelos"
          description="Verifique a conexão e tente de novo."
          onRetry={() => void refetchTemplates()}
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <CardTitle>Modelos de e-mail</CardTitle>
              <CardDescription>Modelos prontos com pixel de rastreamento integrado</CardDescription>
            </div>
            <Dialog
              open={isCreateOpen}
              onOpenChange={(o) => (o ? setIsCreateOpen(true) : closeCreate())}
            >
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo modelo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Criar modelo</DialogTitle>
                  <DialogDescription>
                    Crie um novo modelo de e-mail. O pixel de rastreamento será inserido
                    automaticamente.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-template-name">Nome do modelo</Label>
                      <Input
                        id="new-template-name"
                        placeholder="Ex: Proposta Comercial"
                        value={newTemplate.name}
                        onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-template-category">Categoria</Label>
                      <Input
                        id="new-template-category"
                        placeholder="Ex: Comercial"
                        value={newTemplate.category}
                        onChange={(e) =>
                          setNewTemplate({ ...newTemplate, category: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-template-subject">Assunto</Label>
                    <Input
                      id="new-template-subject"
                      placeholder="Use {{variavel}} para campos dinâmicos"
                      value={newTemplate.subject}
                      onChange={(e) => setNewTemplate({ ...newTemplate, subject: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-template-body">Corpo do e-mail</Label>
                    <Textarea
                      id="new-template-body"
                      placeholder="Escreva o corpo do e-mail..."
                      className="min-h-[200px]"
                      value={newTemplate.body}
                      onChange={(e) => setNewTemplate({ ...newTemplate, body: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Dica: Use {'{{nome}}'}, {'{{empresa}}'}, {'{{produto}}'} para variáveis
                      dinâmicas
                    </p>
                  </div>
                  <Button
                    onClick={handleCreateTemplate}
                    className="w-full"
                    disabled={createTemplate.isPending}
                  >
                    {createTemplate.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="mr-2 h-4 w-4" />
                    )}
                    Criar modelo
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {categories.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Badge key={cat} variant="secondary">
                  {cat}
                </Badge>
              ))}
            </div>
          )}

          {templates.length === 0 ? (
            <EmptyState
              type="templates"
              title="Nenhum modelo criado"
              description="Crie modelos prontos com pixel de rastreamento integrado para enviar e-mails profissionais rapidamente."
              action={
                <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Criar modelo
                </Button>
              }
            />
          ) : (
            <ScrollArea className="h-[500px]">
              <div className="grid gap-4">
                {templates.map((template) => (
                  <Card key={template.id} className="bg-muted/30">
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-2">
                            <h4 className="line-clamp-2 font-medium" title={template.name}>
                              {template.name}
                            </h4>
                            <Badge variant="outline" className="shrink-0 whitespace-nowrap text-xs">
                              {template.category}
                            </Badge>
                          </div>
                          <p className="mb-2 text-sm text-muted-foreground">{template.subject}</p>
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            {template.body.slice(0, 150)}...
                          </p>
                          <p className="mt-2 text-xs text-muted-foreground">
                            Usado {template.usage_count} {plural(template.usage_count, 'vez', 'vezes')}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <TooltipWrapper content="Visualizar modelo">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handlePreview(template)}
                              aria-label={`Visualizar modelo ${template.name}`}
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </TooltipWrapper>
                          <TooltipWrapper content="Editar modelo">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenEdit(template)}
                              aria-label={`Editar ${template.name}`}
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </TooltipWrapper>
                          <TooltipWrapper content="Copiar com rastreamento">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setCopyEmail('');
                                setCopyTemplate(template);
                              }}
                              disabled={isPreparing === template.id}
                              aria-label={`Copiar ${template.name} com rastreamento`}
                            >
                              {isPreparing === template.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              ) : (
                                <Copy className="h-4 w-4" aria-hidden="true" />
                              )}
                            </Button>
                          </TooltipWrapper>
                          <TooltipWrapper content="Excluir modelo">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Excluir modelo ${template.name}`}
                              onClick={() => setTemplateToDelete(template)}
                              disabled={deleteTemplate.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                            </Button>
                          </TooltipWrapper>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedTemplate?.name}</DialogTitle>
            <DialogDescription>Pré-visualização do modelo</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <p className="text-sm text-muted-foreground">Assunto:</p>
              <p className="font-medium">{selectedTemplate?.subject}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Corpo:</p>
              <div className="whitespace-pre-wrap rounded-lg bg-muted/30 p-4 text-sm">
                {selectedTemplate?.body}
              </div>
            </div>
            <Button
              className="w-full"
              onClick={() => {
                if (selectedTemplate) {
                  setCopyEmail('');
                  setCopyTemplate(selectedTemplate);
                }
                setIsPreviewOpen(false);
              }}
            >
              <Copy className="mr-2 h-4 w-4" />
              Copiar modelo
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editingTemplate !== null}
        onOpenChange={(o) => {
          if (!o) closeEdit();
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar modelo</DialogTitle>
            <DialogDescription>
              Ajuste nome, categoria, assunto e corpo. As variáveis {'{{nome}}'} permanecem
              disponíveis.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-template-name">Nome do modelo</Label>
                <Input
                  id="edit-template-name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-template-category">Categoria</Label>
                <Input
                  id="edit-template-category"
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-template-subject">Assunto</Label>
              <Input
                id="edit-template-subject"
                value={editForm.subject}
                onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-template-body">Corpo do e-mail</Label>
              <Textarea
                id="edit-template-body"
                className="min-h-[200px]"
                value={editForm.body}
                onChange={(e) => setEditForm({ ...editForm, body: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={closeEdit}
                loading={updateTemplate.isPending}
                disabled={updateTemplate.isPending}
              >
                Cancelar
              </Button>
              <Button
                className="flex-1"
                onClick={handleUpdateTemplate}
                disabled={updateTemplate.isPending || !editIsDirty}
              >
                {updateTemplate.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Check className="mr-2 h-4 w-4" />
                )}
                Salvar alterações
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={copyTemplate !== null}
        onOpenChange={(o) => {
          if (!o) closeCopy();
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Copiar modelo com rastreamento</DialogTitle>
            <DialogDescription>
              Informe o e-mail de quem vai receber para gerar o pixel e os links rastreados.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="copy-template-email">E-mail do destinatário</Label>
            <Input
              id="copy-template-email"
              type="email"
              required
              value={copyEmail}
              onChange={(e) => setCopyEmail(e.target.value)}
              placeholder="cliente@empresa.com"
              disabled={isPreparing !== null}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeCopy} disabled={isPreparing !== null}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                if (copyTemplate) void handleCopyTemplate(copyTemplate);
              }}
              disabled={!copyEmailValid || isPreparing !== null}
            >
              {isPreparing !== null ? 'Preparando…' : 'Copiar modelo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <UnsavedChangesDialog
        open={createGuard.isBlocked}
        onConfirm={createGuard.discard}
        onCancel={createGuard.keepEditing}
      />
      <UnsavedChangesDialog
        open={editGuard.isBlocked}
        onConfirm={editGuard.discard}
        onCancel={editGuard.keepEditing}
      />
      <ConfirmDialog
        open={!!templateToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteTemplate.isPending) setTemplateToDelete(null);
        }}
        title={`Excluir o modelo ${templateToDelete?.name ?? ''}?`}
        description="Este modelo deixa de ficar disponível para escolher nos envios. Não dá para desfazer."
        confirmLabel="Excluir modelo"
        onConfirm={() => {
          if (!templateToDelete) return;
          const id = templateToDelete.id;
          setTemplateToDelete(null);
          handleDeleteTemplate(id);
        }}
        isLoading={deleteTemplate.isPending}
      />
    </div>
  );
}

export const TemplatesTab = memo(TemplatesTabBase);
export default TemplatesTab;
