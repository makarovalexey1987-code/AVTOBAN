import { useInfiniteQuery } from '@tanstack/react-query';
import { getInspections } from '../api';
import type { InspectionFilters } from '../types';

export const INSPECTIONS_QUERY_KEY = 'inspections';

/** Бэкенд использует page-based пагинацию (next/previous URL), не cursor */
export function useInspections(filters?: InspectionFilters) {
  return useInfiniteQuery({
    queryKey: [INSPECTIONS_QUERY_KEY, filters],
    queryFn: ({ pageParam }) => getInspections(filters, pageParam as number | undefined),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.next ? allPages.length + 1 : undefined,
  });
}
