import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { objectsApi } from '../api';
import type { ObjectFilters } from '../types';

export const OBJECTS_QUERY_KEY = 'objects';

export function useObjects(filters: ObjectFilters = {}, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: [OBJECTS_QUERY_KEY, filters, page, pageSize],
    queryFn: () => objectsApi.getObjects(filters, page, pageSize),
    placeholderData: keepPreviousData,
    staleTime: 30000,
  });
}
