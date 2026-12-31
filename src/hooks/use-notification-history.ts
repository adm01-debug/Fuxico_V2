/** Hook para histórico de notificações */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { Json } from '@/integrations/supabase/types';

export interface NotificationHistoryItem {
  id: string;
  user_id: string;
  type: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  title: string;
  message: string;
  metadata: Json;
  is_read: boolean;
  created_at: string;
}

export function useNotificationHistory(limit = 50) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: notifications,
    isLoading,
    error,
    refetch,
  } = useQuery({
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    queryKey: ['notification-history', user?.id, limit],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('notification_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data ?? []) as NotificationHistoryItem[];
    },
    enabled: !!user?.id,
  });

  const unreadCount = notifications?.filter((n) => !n.is_read).length ?? 0;

  const markAsRead = useMutation({
    mutationFn: async (notificationId: string) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('notification_history')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-history', user?.id] });
    },
    onError: () => {
      toast.error('Não foi possível marcar a notificação como lida.');
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('notification_history')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-history', user?.id] });
      toast.success('Notificações marcadas como lidas');
    },
    onError: () => {
      toast.error('Não foi possível marcar as notificações como lidas.');
    },
  });

  const deleteNotification = useMutation({
    mutationFn: async (notificationId: string) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('notification_history')
        .delete()
        .eq('id', notificationId)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-history', user?.id] });
      toast.success('Notificação excluída');
    },
    onError: () => {
      toast.error('Não foi possível excluir a notificação.');
    },
  });

  const clearAll = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');

      const { error } = await supabase.from('notification_history').delete().eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-history', user?.id] });
      toast.success('Histórico excluído');
    },
    onError: () => {
      toast.error('Não foi possível limpar o histórico.');
    },
  });

  const addNotification = useMutation({
    mutationFn: async (notification: {
      type: string;
      severity: string;
      title: string;
      message: string;
      metadata?: Json;
    }) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { error } = await supabase.from('notification_history').insert([
        {
          user_id: user.id,
          type: notification.type,
          severity: notification.severity,
          title: notification.title,
          message: notification.message,
          metadata: notification.metadata ?? {},
        },
      ]);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-history', user?.id] });
    },
    onError: () => {
      toast.error('Não foi possível registrar a notificação.');
    },
  });

  return {
    notifications: notifications ?? [],
    isLoading,
    error,
    refetch,
    unreadCount,
    markAsRead: markAsRead.mutate,
    markAllAsRead: markAllAsRead.mutate,
    deleteNotification: deleteNotification.mutate,
    clearAll: clearAll.mutate,
    addNotification: addNotification.mutate,
    isDeletingNotification: deleteNotification.isPending,
    isClearing: clearAll.isPending,
    isMarkingAllAsRead: markAllAsRead.isPending,
  };
}
