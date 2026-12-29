import { memo, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Loader2,
  Mail,
  MousePointerClick,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  StickyNote,
  Trash2,
  Users,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import ConfirmDialog from '@/components/dashboard/ConfirmDialog';
import {
  DEAL_STAGES,
  useCreateDeal,
  useCrmActivities,
  useCrmContacts,
  useCrmDeals,
  useCrmSettings,
  useCrmStatus,
  useDeleteContact,
  useDeleteDeal,
  useTestCrmConnection,
  useUpdateContact,
  useUpdateDeal,
  useUpsertContact,
  type CrmActivity,
  type CrmActivityType,
  type CrmContact,
  type CrmDeal,
  type CrmDealStage,
} from '@/features/crm/hooks/use-crm';

const relativeTime = (value: string) =>
  formatDistanceToNow(new Date(value), { addSuffix: true, locale: ptBR });

const formatCurrency = (value: number | null, currency: string) =>
  `${Number(value ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} ${currency}`;

const stageLabel = (stage: CrmDealStage) =>
  DEAL_STAGES.find((item) => item.value === stage)?.label ?? stage;

function ActivityIcon({ type }: { type: CrmActivityType }) {
  switch (type) {
    case 'email_open':
      return <Mail className="h-4 w-4 text-blue-600" />;
    case 'link_click':
      return <MousePointerClick className="h-4 w-4 text-green-600" />;
    case 'document_view':
      return <FileText className="h-4 w-4 text-purple-600" />;
    case 'email_sent':
      return <Send className="h-4 w-4 text-sky-600" />;
    case 'note':
      return <StickyNote className="h-4 w-4 text-amber-600" />;
    case 'deal_stage':
      return <Briefcase className="h-4 w-4 text-indigo-600" />;
    default:
      return <Activity className="h-4 w-4 text-muted-foreground" />;
  }
}

type PanelStatus = 'loading' | 'empty' | 'ready';

// =============================================================================
// ATIVIDADES
// =============================================================================

function ActivitiesPanel() {
  const { data: activities = [], isLoading, refetch, isFetching } = useCrmActivities();
  const isEmpty = activities.length === 0;
  let status: PanelStatus = 'ready';
  if (isLoading) status = 'loading';
  else if (isEmpty) status = 'empty';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Atividades</CardTitle>
          <CardDescription>
            {isLoading ? 'Carregando...' : `${activities.length} atividades registradas`}
          </CardDescription>
        </div>
        <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-1 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </CardHeader>
      <CardContent>
        {status === 'loading' && (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        )}
        {status === 'empty' && (
          <div className="py-10 text-center text-sm text-muted-foreground">
            Nenhuma atividade registrada ainda.
          </div>
        )}
        {status === 'ready' && (
          <ScrollArea className="h-[400px] pr-3">
            <div className="space-y-2">
              {activities.map((activity: CrmActivity) => (
                <div key={activity.id} className="rounded-lg bg-muted/30">
                  <div className="flex items-start gap-3 p-4">
                    <div className="mt-0.5">
                      <ActivityIcon type={activity.type} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{activity.subject}</p>
                      {activity.description ? (
                        <p className="text-sm text-muted-foreground">{activity.description}</p>
                      ) : null}
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {activity.contact_email ? <span>{activity.contact_email}</span> : null}
                        <span>·</span>
                        <span>{relativeTime(activity.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

// =============================================================================
// CONTATOS
// =============================================================================

interface ContactFormState {
  email: string;
  name: string;
  company: string;
  phone: string;
  notes: string;
}

const EMPTY_CONTACT_FORM: ContactFormState = {
  email: '',
  name: '',
  company: '',
  phone: '',
  notes: '',
};

function ContactsPanel() {
  const { data: contacts = [], isLoading, refetch, isFetching } = useCrmContacts();
  const upsertContact = useUpsertContact();
  const updateContact = useUpdateContact();
  const deleteContact = useDeleteContact();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CrmContact | null>(null);
  const [form, setForm] = useState<ContactFormState>(EMPTY_CONTACT_FORM);
  const [contactToDelete, setContactToDelete] = useState<CrmContact | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return contacts;
    return contacts.filter(
      (contact) =>
        contact.email.toLowerCase().includes(term) ||
        (contact.name ?? '').toLowerCase().includes(term) ||
        (contact.company ?? '').toLowerCase().includes(term)
    );
  }, [contacts, search]);

  const emptyMessage =
    contacts.length === 0 ? 'Nenhum contato cadastrado ainda.' : 'Nenhum contato encontrado.';
  let status: PanelStatus = 'ready';
  if (isLoading) status = 'loading';
  else if (filtered.length === 0) status = 'empty';

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_CONTACT_FORM);
    setDialogOpen(true);
  };

  const openEdit = (contact: CrmContact) => {
    setEditing(contact);
    setForm({
      email: contact.email,
      name: contact.name ?? '',
      company: contact.company ?? '',
      phone: contact.phone ?? '',
      notes: contact.notes ?? '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const email = form.email.trim().toLowerCase();
    if (!email) return;

    if (editing) {
      updateContact.mutate(
        {
          id: editing.id,
          email,
          name: form.name.trim() || undefined,
          company: form.company.trim() || undefined,
          phone: form.phone.trim() || undefined,
          notes: form.notes.trim(),
        },
        { onSuccess: () => setDialogOpen(false) }
      );
      return;
    }

    upsertContact.mutate(
      {
        email,
        name: form.name.trim() || undefined,
        company: form.company.trim() || undefined,
        phone: form.phone.trim() || undefined,
        source: 'manual',
      },
      { onSuccess: () => setDialogOpen(false) }
    );
  };

  const isSaving = upsertContact.isPending || updateContact.isPending;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Contatos</CardTitle>
          <CardDescription>
            {isLoading ? 'Carregando...' : `${contacts.length} contatos na base`}
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          </Button>
          <Button size="sm" onClick={openNew}>
            <Plus className="mr-1 h-4 w-4" />
            Novo contato
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome, email ou empresa"
            className="pl-9"
          />
        </div>

        {status === 'loading' && (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        )}
        {status === 'empty' && (
          <div className="py-10 text-center text-sm text-muted-foreground">{emptyMessage}</div>
        )}
        {status === 'ready' && (
          <ScrollArea className="h-[400px] pr-3">
            <div className="space-y-2">
              {filtered.map((contact) => (
                <div key={contact.id} className="rounded-lg bg-muted/30">
                  <div className="flex items-start justify-between gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{contact.name || contact.email}</p>
                      <p className="text-sm text-muted-foreground">{contact.email}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        {contact.company ? (
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {contact.company}
                          </span>
                        ) : null}
                        {contact.phone ? (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {contact.phone}
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {relativeTime(contact.updated_at)}
                        </span>
                        <Badge variant="secondary">{contact.source}</Badge>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${contact.email}`}
                        onClick={() => openEdit(contact)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remover ${contact.email}`}
                        onClick={() => setContactToDelete(contact)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar contato' : 'Novo contato'}</DialogTitle>
            <DialogDescription>
              Os contatos alimentam as atividades e os negócios do CRM.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="crm-contact-email">Email *</Label>
              <Input
                id="crm-contact-email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="contato@empresa.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="crm-contact-name">Nome</Label>
              <Input
                id="crm-contact-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="crm-contact-company">Empresa</Label>
                <Input
                  id="crm-contact-company"
                  value={form.company}
                  onChange={(event) => setForm({ ...form, company: event.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="crm-contact-phone">Telefone</Label>
                <Input
                  id="crm-contact-phone"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </div>
            </div>
            {editing ? (
              <div className="space-y-1.5">
                <Label htmlFor="crm-contact-notes">Anotações</Label>
                <Textarea
                  id="crm-contact-notes"
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                  rows={3}
                />
              </div>
            ) : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={!form.email.trim() || isSaving}>
              {isSaving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(contactToDelete)}
        onOpenChange={(open) => {
          if (!open) setContactToDelete(null);
        }}
        title="Remover contato"
        description={`Remover ${contactToDelete?.email ?? ''}? As atividades vinculadas também serão removidas.`}
        confirmLabel="Remover"
        variant="danger"
        isLoading={deleteContact.isPending}
        onConfirm={() => {
          if (!contactToDelete) return;
          deleteContact.mutate(contactToDelete.id, {
            onSuccess: () => setContactToDelete(null),
          });
        }}
      />
    </Card>
  );
}

// =============================================================================
// NEGÓCIOS
// =============================================================================

interface DealFormState {
  title: string;
  email: string;
  value: string;
  stage: CrmDealStage;
}

const EMPTY_DEAL_FORM: DealFormState = { title: '', email: '', value: '', stage: 'NEW' };

function DealsPanel() {
  const { data: deals = [], isLoading, refetch, isFetching } = useCrmDeals();
  const isEmpty = deals.length === 0;
  let status: PanelStatus = 'ready';
  if (isLoading) status = 'loading';
  else if (isEmpty) status = 'empty';
  const createDeal = useCreateDeal();
  const updateDeal = useUpdateDeal();
  const deleteDeal = useDeleteDeal();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<DealFormState>(EMPTY_DEAL_FORM);
  const [dealToDelete, setDealToDelete] = useState<CrmDeal | null>(null);

  const openNew = () => {
    setForm(EMPTY_DEAL_FORM);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const title = form.title.trim();
    if (!title) return;

    const parsedValue = Number(form.value.replace(',', '.'));
    createDeal.mutate(
      {
        title,
        email: form.email.trim().toLowerCase() || undefined,
        value: Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : undefined,
        source: 'manual',
        stage: form.stage,
      },
      { onSuccess: () => setDialogOpen(false) }
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Negócios</CardTitle>
          <CardDescription>
            {isLoading ? 'Carregando...' : `${deals.length} negócios no funil`}
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          </Button>
          <Button size="sm" onClick={openNew}>
            <Plus className="mr-1 h-4 w-4" />
            Novo negócio
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {status === 'loading' && (
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        )}
        {status === 'empty' && (
          <div className="py-10 text-center text-sm text-muted-foreground">
            Nenhum negócio encontrado. Crie o primeiro para começar o funil.
          </div>
        )}
        {status === 'ready' && (
          <ScrollArea className="h-[400px] pr-3">
            <div className="space-y-2">
              {deals.map((deal) => (
                <div key={deal.id} className="rounded-lg bg-muted/30">
                  <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{deal.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {deal.contact_name || deal.contact_email || 'Sem contato vinculado'}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          <span className="font-semibold text-green-600">
                            {formatCurrency(deal.value, deal.currency)}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {relativeTime(deal.created_at)}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Select
                        value={deal.stage}
                        onValueChange={(value) =>
                          updateDeal.mutate({ id: deal.id, stage: value as CrmDealStage })
                        }
                        disabled={updateDeal.isPending}
                      >
                        <SelectTrigger className="w-[150px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DEAL_STAGES.map((stage) => (
                            <SelectItem key={stage.value} value={stage.value}>
                              {stage.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Badge variant="outline">{stageLabel(deal.stage)}</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remover ${deal.title}`}
                        onClick={() => setDealToDelete(deal)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo negócio</DialogTitle>
            <DialogDescription>
              Vincule o negócio a um contato informando o email. Se o contato não existir, ele é
              criado automaticamente.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="crm-deal-title">Título *</Label>
              <Input
                id="crm-deal-title"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                placeholder="Proposta comercial"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="crm-deal-email">Email do contato</Label>
              <Input
                id="crm-deal-email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="crm-deal-value">Valor (BRL)</Label>
                <Input
                  id="crm-deal-value"
                  inputMode="decimal"
                  value={form.value}
                  onChange={(event) => setForm({ ...form, value: event.target.value })}
                  placeholder="0,00"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Etapa</Label>
                <Select
                  value={form.stage}
                  onValueChange={(value) => setForm({ ...form, stage: value as CrmDealStage })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEAL_STAGES.map((stage) => (
                      <SelectItem key={stage.value} value={stage.value}>
                        {stage.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={!form.title.trim() || createDeal.isPending}>
              {createDeal.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
              Criar negócio
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(dealToDelete)}
        onOpenChange={(open) => {
          if (!open) setDealToDelete(null);
        }}
        title="Remover negócio"
        description={`Remover "${dealToDelete?.title ?? ''}" do funil?`}
        confirmLabel="Remover"
        variant="danger"
        isLoading={deleteDeal.isPending}
        onConfirm={() => {
          if (!dealToDelete) return;
          deleteDeal.mutate(dealToDelete.id, { onSuccess: () => setDealToDelete(null) });
        }}
      />
    </Card>
  );
}

// =============================================================================
// CONFIGURAÇÃO
// =============================================================================

interface AutomationRow {
  key: 'autoSyncContacts' | 'autoRegisterActivities' | 'autoCreateDeals' | 'sendNotifications';
  label: string;
  description: string;
}

const AUTOMATIONS: AutomationRow[] = [
  {
    key: 'autoSyncContacts',
    label: 'Sincronizar contatos',
    description: 'Cria contatos automaticamente a partir dos envios de email.',
  },
  {
    key: 'autoRegisterActivities',
    label: 'Registrar atividades',
    description: 'Registra aberturas, cliques e visualizações na linha do tempo.',
  },
  {
    key: 'autoCreateDeals',
    label: 'Criar negócios',
    description: 'Cria negócios automaticamente quando houver interesse do contato.',
  },
  {
    key: 'sendNotifications',
    label: 'Notificações',
    description: 'Avisa quando um contato interage com os seus envios.',
  },
];

function ConfigPanel() {
  const { settings, isLoading, isUpdating, updateSettings } = useCrmSettings();
  const { isConfigured } = useCrmStatus();
  const testConnection = useTestCrmConnection();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  const active = settings.enabled && isConfigured;

  return (
    <div className="space-y-6" role="region" aria-label="Configuração do CRM">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status</CardTitle>
          <CardDescription>Verifique se o CRM nativo está operacional.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {active ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-500" />
              )}
              <span className="text-sm font-medium">
                {active ? 'CRM nativo ativo' : 'CRM desativado'}
              </span>
            </div>
            <Badge variant={active ? 'default' : 'secondary'}>
              {active ? 'Conectado' : 'Desconectado'}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="crm-enabled">CRM ativo</Label>
            <Switch
              id="crm-enabled"
              checked={settings.enabled}
              disabled={isUpdating}
              onCheckedChange={(checked) => updateSettings({ enabled: checked })}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => testConnection.mutate()}
            disabled={testConnection.isPending}
          >
            {testConnection.isPending ? (
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
            ) : (
              <Activity className="mr-1 h-4 w-4" />
            )}
            Testar conexão
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Automações</CardTitle>
          <CardDescription>Defina o que o CRM deve fazer sozinho.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {AUTOMATIONS.map((automation) => (
            <div key={automation.key} className="flex items-start justify-between gap-4">
              <div>
                <Label htmlFor={`crm-${automation.key}`}>{automation.label}</Label>
                <p className="text-xs text-muted-foreground">{automation.description}</p>
              </div>
              <Switch
                id={`crm-${automation.key}`}
                checked={settings[automation.key]}
                disabled={isUpdating}
                onCheckedChange={(checked) => updateSettings({ [automation.key]: checked })}
              />
            </div>
          ))}

          <div className="space-y-1.5 pt-2">
            <Label>Etapa padrão de novos negócios</Label>
            <Select
              value={settings.defaultDealStage}
              onValueChange={(value) => updateSettings({ defaultDealStage: value as CrmDealStage })}
              disabled={isUpdating}
            >
              <SelectTrigger className="w-full sm:w-[240px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEAL_STAGES.map((stage) => (
                  <SelectItem key={stage.value} value={stage.value}>
                    {stage.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// =============================================================================
// TABS
// =============================================================================

const TAB_ITEMS = [
  { value: 'activities', label: 'Atividades', icon: Activity },
  { value: 'contacts', label: 'Contatos', icon: Users },
  { value: 'deals', label: 'Negócios', icon: Briefcase },
  { value: 'config', label: 'Config', icon: Settings },
] as const;

function CrmTabBase() {
  const { settings } = useCrmSettings();
  const enabled = settings.enabled;

  return (
    <div className="space-y-6" role="region" aria-label="CRM nativo">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>CRM Nativo</CardTitle>
              <CardDescription>
                Contatos, negócios e atividades do Fuxico — sem depender de sistemas externos.
              </CardDescription>
            </div>
          </div>
          <Badge variant={enabled ? 'default' : 'secondary'}>{enabled ? 'Ativo' : 'Inativo'}</Badge>
        </CardHeader>
      </Card>

      <Tabs defaultValue="activities">
        <TabsList className="grid w-full grid-cols-4">
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <TabsTrigger key={item.value} value={item.value}>
                <Icon className="h-4 w-4" />
                <span className="ml-2 hidden sm:inline">{item.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="activities" className="mt-4">
          <ActivitiesPanel />
        </TabsContent>
        <TabsContent value="contacts" className="mt-4">
          <ContactsPanel />
        </TabsContent>
        <TabsContent value="deals" className="mt-4">
          <DealsPanel />
        </TabsContent>
        <TabsContent value="config" className="mt-4">
          <ConfigPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export const CrmTab = memo(CrmTabBase);
export default CrmTab;
