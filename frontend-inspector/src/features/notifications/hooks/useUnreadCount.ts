import { useQuery } from '@tanstack/react-query';
import { getUnreadCount } from '../api';

export const UNREAD_COUNT_QUERY_KEY = 'unread-count';

const POLLING_INTERVAL = 30000;

export function useUnreadCount() {
  return useQuery({
    queryKey: [UNREAD_COUNT_QUERY_KEY],
    queryFn: getUnreadCount,
    refetchInterval: POLLING_INTERVAL,
    refetchIntervalInBackground: false,
  });
}
