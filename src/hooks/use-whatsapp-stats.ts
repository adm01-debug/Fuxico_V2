import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';

export interface WhatsAppStats {
  /** null quando nao ha fonte de dados (tabela ausente, erro de leitura ou tabela sem linhas) */
  messagesSent: number | null;
  delivered: number | null;
  read: number | null;
  replied: number | null;
  hasMessagingSource: boolean;
}

export const EMPTY_WHATSAPP_STATS: WhatsAppStats = {
  messagesSent: null,
  delivered: null,
  read: null,
  replied: null,
  hasMessagingSource: false,
};

export function useWhatsAppStats() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['whatsapp-stats', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<WhatsAppStats> => {
      const userId = user?.id;
      if (!userId) return EMPTY_WHATSAPP_STATS;

      const messages = supabase.from('whatsapp_messages' as never);
      const { error } = await messages
        .select('id', { head: true, count: 'exact' })
        .eq('user_id', userId)
        .limit(1);
      // Tabela ausente ou erro de leitura: sem fonte, nunca zero inventado.
      if (error) return EMPTY_WHATSAPP_STATS;

      const { data, error: rowsError } = await messages
        .select('delivery_status, metadata')
        .eq('user_id', userId);
      if (rowsError) return EMPTY_WHATSAPP_STATS;

      const rows = (data ?? []) as Array<{
        delivery_status: string | null;
        metadata: Record<string, unknown> | null;
      }>;
      // Tabela existe, mas sem linhas para o usuario: vazio e nao zero medido.
      if (rows.length === 0) return EMPTY_WHATSAPP_STATS;

      const delivered = rows.filter(
        (r) => (r.delivery_status ?? '').trim().toLowerCase() === 'delivered'
      ).length;
      const read = rows.filter(
        (r) => (r.delivery_status ?? '').trim().toLowerCase() === 'read'
      ).length;
      const replied = rows.filter((r) => {
        const m = r.metadata ?? {};
        return (
          m.replied === true || m.reply_count !== undefined || m.replied_at !== undefined
        );
      }).length;

      return { messagesSent: rows.length, delivered, read, replied, hasMessagingSource: true };
    },
  });
}