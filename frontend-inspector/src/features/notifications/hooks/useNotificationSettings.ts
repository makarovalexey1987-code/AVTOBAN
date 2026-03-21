import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSettings, updateSettings, retryDelivery, getNotificationHistory } from '../api';
import type { NotificationSettings } from '../types';

export const NOTIFICATION_SETTINGS_QUERY_KEY = 'notification-settings';
export const NOTIFICATION_HISTORY_QUERY_KEY = 'notification-history';

export function useNotificationSettings() {
  return useQuery({
    queryKey: [NOTIFICATION_SETTINGS_QUERY_KEY],
    queryFn: getSettings,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<NotificationSettings>) => updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [NOTIFICATION_SETTINGS_QUERY_KEY] });
    },
  });
}

export function useRetryDelivery() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => retryDelivery(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [NOTIFICATION_HISTORY_QUERY_KEY, id] });
    },
  });
}

export function useNotificationHistory(id: number) {
  return useQuery({
    queryKey: [NOTIFICATION_HISTORY_QUERY_KEY, id],
    queryFn: () => getNotificationHistory(id),
    enabled: !!id,
  });
}
