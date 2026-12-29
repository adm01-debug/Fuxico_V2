// FUXICO - Feature: CRM nativo
// Substitui a integração Bitrix24 removida no PR #172. Mesmo contrato funcional
// (contatos, atividades, negócios e automações), agora servido pelas tabelas
// public.crm_* do nosso próprio Supabase.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { log } from '@/lib/logger';

export type CrmDealStage = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'WON' | 'LOST';

export type CrmActivityType =
  'email_open' | 'link_click' | 'document_view' | 'email_sent' | 'note' | 'deal_stage';

export const DEAL_STAGES: { value: CrmDealStage; label: string }[] = [
  { value: 'NEW', label: 'Novo' },
  { value: 'CONTACTED', label: 'Contatado' },
  { value: 'QUALIFIED', label: 'Qualificado' },
  { value: 'PROPOSAL', label: 'Proposta' },
  { value: 'WON', label: 'Ganho' },
  { value: 'LOST', label: 'Perdido' },
];

export interface CrmSettings {
  enabled: boolean;
  autoSyncContacts: boolean;
  autoRegisterActivities: boolean;
  autoCreateDeals: boolean;
  sendNotifications: boolean;
  defaultDealStage: CrmDealStage;
  updatedAt?: string;
}

export interface CrmContact {
  id: string;
  user_id: string;
  email: string;
  name: string | null;
  company: string | null;
  phone: string | null;
  source: string;
  tags: string[];
  notes: string;
  list_ids: string[];
  last_contacted: string | null;
  emails_sent: number;
  emails_opened: number;
  created_at: string;
  updated_at: string;
}

export interface CrmDeal {
  id: string;
  user_id: string;
  contact_id: string | null;
  contact_email?: string | null;
  contact_name?: string | null;
  title: string;
  stage: CrmDealStage;
  value: number | null;
  currency: string;
  source: string | null;
  notes: string;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CrmActivity {
  id: string;
  user_id: string;
  contact_id: string | null;
  contact_email: string | null;
  type: CrmActivityType;
  subject: string;
  description: string;
  tracking_id: string | null;
  created_at: string;
}

const DEFAULT_SETTINGS: CrmSettings = {
  enabled: true,
  autoSyncContacts: true,
  autoRegisterActivities: true,
  autoCreateDeals: false,
  sendNotifications: true,
  defaultDealStage: 'NEW',
};

interface SettingsRow {
  enabled: boolean | null;
  auto_sync_contacts: boolean | null;
  auto_register_activities: boolean | null;
  auto_create_deals: boolean | null;
  send_notifications: boolean | null;
  default_deal_stage: string | null;
  updated_at: string | null;
}

function mapSettings(row: SettingsRow): CrmSettings {
  return {
    enabled: row.enabled ?? DEFAULT_SETTINGS.enabled,
    autoSyncContacts: row.auto_sync_contacts ?? DEFAULT_SETTINGS.autoSyncContacts,
    autoRegisterActivities: row.auto_register_activities ?? DEFAULT_SETTINGS.autoRegisterActivities,
    autoCreateDeals: row.auto_create_deals ?? DEFAULT_SETTINGS.autoCreateDeals,
    sendNotifications: row.send_notifications ?? DEFAULT_SETTINGS.sendNotifications,
    defaultDealStage: (row.default_deal_stage as CrmDealStage) ?? DEFAULT_SETTINGS.defaultDealStage,
    updatedAt: row.updated_at ?? undefined,
  };
}

// ---------------------------------------------------------------------------
// Configuração
// ---------------------------------------------------------------------------

export function useCrmSettings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['crm-settings'],
    queryFn: async (): Promise<CrmSettings> => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('crm_settings')
        .select(
          'enabled, auto_sync_contacts, auto_register_activities, auto_create_deals, send_notifications, default_deal_stage, updated_at'
        )
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        log.warn('Failed to fetch CRM settings', { error: error.message });
        throw error;
      }
      if (!data) return DEFAULT_SETTINGS;
      return mapSettings(data as SettingsRow);
    },
    staleTime: 5 * 60 * 1000,
  });

  const updateMutation = useMutation({
    mutationFn: async (partial: Partial<CrmSettings>) => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) throw new Error('Not authenticated');

      const payload: Record<string, unknown> = { user_id: user.id };
      if (partial.enabled !== undefined) payload.enabled = partial.enabled;
      if (partial.autoSyncContacts !== undefined)
        payload.auto_sync_contacts = partial.autoSyncContacts;
      if (partial.autoRegisterActivities !== undefined)
        payload.auto_register_activities = partial.autoRegisterActivities;
      if (partial.autoCreateDeals !== undefined)
        payload.auto_create_deals = partial.autoCreateDeals;
      if (partial.sendNotifications !== undefined)
        payload.send_notifications = partial.sendNotifications;
      if (partial.defaultDealStage !== undefined)
        payload.default_deal_stage = partial.defaultDealStage;

      const { error } = await supabase
        .from('crm_settings')
        .upsert(payload, { onConflict: 'user_id' });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-settings'] });
      queryClient.invalidateQueries({ queryKey: ['crm'] });
      toast({ title: 'Configuração salva', description: 'Preferências do CRM atualizadas.' });
    },
    onError: (error: Error) => {
      log.error('Failed to update CRM settings', error);
      toast({ title: 'Erro ao salvar', description: error.message, variant: 'destructive' });
    },
  });

  return {
    settings: query.data ?? DEFAULT_SETTINGS,
    isLoading: query.isLoading,
    isUpdating: updateMutation.isPending,
    updateSettings: updateMutation.mutate,
  };
}

export function useCrmStatus() {
  const { settings, isLoading } = useCrmSettings();
  return { isConfigured: settings.enabled, isLoading, settings };
}

// ---------------------------------------------------------------------------
// Contatos
// ---------------------------------------------------------------------------

export function useCrmContacts(limit = 50) {
  return useQuery({
    queryKey: ['crm', 'contacts', limit],
    queryFn: async (): Promise<CrmContact[]> => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) return [];

      const { data, error } = await supabase
        .from('crm_contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data || []) as CrmContact[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpsertContact() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (input: {
      email: string;
      name?: string | null;
      phone?: string | null;
      company?: string | null;
      source?: string | null;
    }) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error('Not authenticated');

      const { data, error } = await supabase.rpc('crm_upsert_contact', {
        p_email: input.email,
        p_name: input.name ?? null,
        p_phone: input.phone ?? null,
        p_company: input.company ?? null,
        p_source: input.source ?? null,
      });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return { id: (row?.id as string) ?? '', isNew: Boolean(row?.is_new) };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'contacts'] });
      toast({
        title: result.isNew ? 'Contato criado' : 'Contato atualizado',
        description: 'O CRM foi sincronizado.',
      });
    },
    onError: (error: Error) => {
      log.error('Failed to upsert CRM contact', error);
      toast({
        title: 'Erro ao salvar contato',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useUpdateContact() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      email?: string;
      name?: string | null;
      company?: string | null;
      phone?: string | null;
      notes?: string;
    }) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error('Not authenticated');

      const { id, ...rest } = input;
      const payload: Record<string, unknown> = {};
      (['email', 'name', 'company', 'phone', 'notes'] as const).forEach((key) => {
        if (rest[key] !== undefined) payload[key] = rest[key];
      });

      const { error } = await supabase.from('crm_contacts').update(payload).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'contacts'] });
      toast({ title: 'Contato atualizado' });
    },
    onError: (error: Error) => {
      log.error('Failed to update CRM contact', error);
      toast({ title: 'Erro ao atualizar', description: error.message, variant: 'destructive' });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error('Not authenticated');
      const { error } = await supabase.from('crm_contacts').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'contacts'] });
      queryClient.invalidateQueries({ queryKey: ['crm', 'deals'] });
      toast({ title: 'Contato removido' });
    },
    onError: (error: Error) => {
      log.error('Failed to delete CRM contact', error);
      toast({ title: 'Erro ao remover', description: error.message, variant: 'destructive' });
    },
  });
}

// ---------------------------------------------------------------------------
// Atividades
// ---------------------------------------------------------------------------

export function useCrmActivities(limit = 50) {
  return useQuery({
    queryKey: ['crm', 'activities', limit],
    queryFn: async (): Promise<CrmActivity[]> => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) return [];

      const { data, error } = await supabase
        .from('crm_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data || []) as CrmActivity[];
    },
    staleTime: 60 * 1000,
  });
}

export function useRegisterActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      type: CrmActivityType;
      subject: string;
      email?: string | null;
      trackingId?: string | null;
      description?: string | null;
    }) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error('Not authenticated');

      const { data, error } = await supabase.rpc('crm_register_activity', {
        p_type: input.type,
        p_subject: input.subject,
        p_email: input.email ?? null,
        p_tracking_id: input.trackingId ?? null,
        p_description: input.description ?? null,
      });
      if (error) throw error;
      return data as string;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'activities'] });
      queryClient.invalidateQueries({ queryKey: ['crm', 'contacts'] });
    },
    // Registro de atividade é best-effort: não pode quebrar o fluxo de e-mail.
    onError: (error: Error) => {
      log.warn('Failed to register CRM activity', { error: error.message });
    },
  });
}

// ---------------------------------------------------------------------------
// Negócios
// ---------------------------------------------------------------------------

interface DealWithContact extends CrmDeal {
  crm_contacts: { email: string | null; name: string | null } | null;
}

export function useCrmDeals(limit = 50) {
  return useQuery({
    queryKey: ['crm', 'deals', limit],
    queryFn: async (): Promise<CrmDeal[]> => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) return [];

      const { data, error } = await supabase
        .from('crm_deals')
        .select('*, crm_contacts(email, name)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;

      return ((data || []) as DealWithContact[]).map(({ crm_contacts, ...deal }) => ({
        ...deal,
        contact_email: crm_contacts?.email ?? null,
        contact_name: crm_contacts?.name ?? null,
      }));
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateDeal() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (input: {
      title: string;
      email?: string | null;
      value?: number | null;
      source?: string | null;
      stage?: CrmDealStage | null;
    }) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error('Not authenticated');

      const { data, error } = await supabase.rpc('crm_create_deal', {
        p_title: input.title,
        p_email: input.email ?? null,
        p_value: input.value ?? null,
        p_source: input.source ?? null,
        p_stage: input.stage ?? null,
      });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return { id: (row?.id as string) ?? '', isNew: Boolean(row?.is_new) };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'deals'] });
      queryClient.invalidateQueries({ queryKey: ['crm', 'contacts'] });
      toast({
        title: result.isNew ? 'Negócio criado' : 'Negócio atualizado',
        description: 'O funil foi atualizado.',
      });
    },
    onError: (error: Error) => {
      log.error('Failed to create CRM deal', error);
      toast({ title: 'Erro ao criar negócio', description: error.message, variant: 'destructive' });
    },
  });
}

export function useUpdateDeal() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      title?: string;
      stage?: CrmDealStage;
      value?: number | null;
      notes?: string;
    }) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error('Not authenticated');

      const { id, ...rest } = input;
      const payload: Record<string, unknown> = { ...rest };
      if (rest.stage === 'WON' || rest.stage === 'LOST') {
        payload.closed_at = new Date().toISOString();
      } else if (rest.stage) {
        payload.closed_at = null;
      }

      const { error } = await supabase.from('crm_deals').update(payload).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'deals'] });
      toast({ title: 'Negócio atualizado' });
    },
    onError: (error: Error) => {
      log.error('Failed to update CRM deal', error);
      toast({ title: 'Erro ao atualizar', description: error.message, variant: 'destructive' });
    },
  });
}

export function useDeleteDeal() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error('Not authenticated');
      const { error } = await supabase.from('crm_deals').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'deals'] });
      toast({ title: 'Negócio removido' });
    },
    onError: (error: Error) => {
      log.error('Failed to delete CRM deal', error);
      toast({ title: 'Erro ao remover', description: error.message, variant: 'destructive' });
    },
  });
}

// ---------------------------------------------------------------------------
// Diagnóstico
// ---------------------------------------------------------------------------

export function useTestCrmConnection() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error('Not authenticated');
      const { error, count } = await supabase
        .from('crm_contacts')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userData.user.id);
      if (error) throw error;
      return count ?? 0;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ['crm'] });
      toast({
        title: 'CRM operacional',
        description: `${count} contato(s) acessível(is) neste momento.`,
      });
    },
    onError: (error: Error) => {
      log.error('CRM connection test failed', error);
      toast({
        title: 'Falha ao acessar o CRM',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
