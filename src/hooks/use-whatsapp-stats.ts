import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';

/**
 * Estatisticas de entrega de WhatsApp.
 *
 * Nao existe tabela de mensagens WhatsApp neste projeto — apenas
 * `whatsapp_configs` (configuracao da conta). Sem registro de envio nao ha
 * como medir entrega, leitura ou resposta, portanto o resultado e "sem dado"
 * e nunca um numero estimado.
 */
export interface WhatsAppStats {
  messagesSent: number;
  delivered: number;
  read: number;
  replied: number;
  /** false = nao ha fonte de mensagens; a tela mostra traco, nunca zero */
  hasMessagingSource: boolean;
}

export const EMPTY_WHATSAPP_STATS: WhatsAppStats = {
  messagesSent: 0,
  delivered: 0,
  read: 0,
  replied: 0,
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

      // Tabela ausente (PGRST205 / 42P01) = nao ha fonte de mensagens.
      if (error) return EMPTY_WHATSAPP_STATS;

      const { data, error: rowsError } = await messages
        .select('delivery_status, metadata')
        .eq('user_id', userId);

      if (rowsError) return EMPTY_WHATSAPP_STATS;

      const rows = (data ?? []) as Array<{
        delivery_status: string | null;
        metadata: Record<string, unknown> | null;
      }>;

      const delivered = rows.filter(
        (r) => (r.delivery_status ?? '').trim().toLowerCase() === 'delivered'
      ).length;
      const read = rows.filter(
        (r) => (r.delivery_status ?? '').trim().toLowerCase() === 'read'
      ).length;
      const replied = rows.filter((r) => {
        const m = r.metadata ?? {};
        return m.replied === true || m.reply_count !== undefined || m.replied_at !== undefined;
      }).length;

      return {
        messagesSent: rows.length,
        delivered,
        read,
        replied,
        hasMessagingSource: true,
      };
    },
  });
}
