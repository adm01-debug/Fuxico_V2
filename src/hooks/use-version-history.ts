// FUXICO - Hook: histórico de versões de entidades

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/integrations/supabase/client';
import { log } from '@/lib/logger';

/** Entidades com trigger de versionamento ativo (ver migration 20261230090000). */
export const VERSIONED_ENTITIES = [
  'crm_contacts',
  'crm_deals',
  'crm_lists',
  'campaigns',
  'email_templates',
  'email_sequences',
  'sequence_steps',
  'feature_flags',
  'whatsapp_configs',
  'webhook_configs',
  'saved_filters',
  'user_preferences',
  'alert_thresholds',
  'custom_domains',
  'whitelabel_config',
  'mfa_settings',
  'gmail_configurations',
  'polls',
  'scheduled_reports',
  'tracked_documents',
] as const;

export type VersionedEntity = (typeof VERSIONED_ENTITIES)[number];

export interface EntityVersion {
  id: string;
  entity_type: string;
  entity_id: string;
  version_number: number;
  data: Record<string, unknown>;
  changed_by: string | null;
  changed_at: string;
  change_summary: string | null;
}

interface UseVersionHistoryParams {
  entityType: string;
  entityId: string | null | undefined;
  enabled?: boolean;
}

export function useVersionHistory({
  entityType,
  entityId,
  enabled = true,
}: UseVersionHistoryParams) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['entity-versions', entityType, entityId],
    queryFn: async (): Promise<EntityVersion[]> => {
      const { data, error } = await supabase
        .from('entity_versions')
        .select('*')
        .eq('entity_type', entityType)
        .eq('entity_id', entityId as string)
        .order('version_number', { ascending: false })
        .limit(100);
      if (error) {
        log.error('Falha ao carregar histórico de versões', error, { entityType, entityId });
        throw error;
      }
      return (data ?? []) as EntityVersion[];
    },
    enabled: !!user && !!entityId && enabled,
    staleTime: 30 * 1000,
  });
}

export function useRestoreVersion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { versionId: string; entityType: string }) => {
      const { data, error } = await supabase.rpc('restore_entity_version', {
        p_version_id: params.versionId,
      });
      if (error) throw error;
      return { result: data, entityType: params.entityType };
    },
    onSuccess: ({ entityType }) => {
      queryClient.invalidateQueries({ queryKey: ['entity-versions', entityType] });
      // A restauração grava na tabela viva: invalida caches dessa entidade.
      queryClient.invalidateQueries({ queryKey: [entityType] });
      toast.success('Versão restaurada com sucesso');
    },
    onError: (error: Error) => {
      log.error('Falha ao restaurar versão', error);
      toast.error('Erro ao restaurar versão', { description: error.message });
    },
  });
}
