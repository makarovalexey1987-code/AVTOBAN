import { useInfiniteQuery } from '@tanstack/react-query';
import { getDefects } from '../api';
import type { DefectFilters } from '../types';

export const DEFECTS_QUERY_KEY = 'defects';

export function useDefects(filters?: DefectFilters) {
  return useInfiniteQuery({
    queryKey: [DEFECTS_QUERY_KEY, filters],
    queryFn: ({ pageParam }) => getDefects(filters, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    getPreviousPageParam: (firstPage) => firstPage.previous_cursor,
  });
}
