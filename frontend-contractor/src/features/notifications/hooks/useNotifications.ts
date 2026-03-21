import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { getNotifications, getNotification, markAsRead, markAllAsRead } from '../api';
import type { NotificationFilters } from '../types';

export const NOTIFICATIONS_QUERY_KEY = 'notifications';
export const NOTIFICATION_QUERY_KEY = 'notification';

export function useNotifications(filters?: NotificationFilters) {
  return useInfiniteQuery({
    queryKey: [NOTIFICATIONS_QUERY_KEY, filters],
    queryFn: ({ pageParam = 1 }) => getNotifications(filters, pageParam),
    getNextPageParam: (lastPage) => {
      if (!lastPage.next) return undefined;
      const url = new URL(lastPage.next);
      const page = url.searchParams.get('page');
      return page ? parseInt(page, 10) : undefined;
    },
    initialPageParam: 1,
  });
}

export function useNotification(id: number) {
  return useQuery({
    queryKey: [NOTIFICATION_QUERY_KEY, id],
    queryFn: () => getNotification(id),
    enabled: !!id,
  });
}

export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });
}

export function useMarkAllAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });
}
