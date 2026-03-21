import { useQuery } from '@tanstack/react-query';
import { objectsApi } from '../api';

export const OBJECT_QUERY_KEY = 'object';

export function useObject(id: number | undefined) {
  return useQuery({
    queryKey: [OBJECT_QUERY_KEY, id],
    queryFn: () => objectsApi.getObject(id!),
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useObjectHistory(id: number | undefined) {
  return useQuery({
    queryKey: [OBJECT_QUERY_KEY, id, 'history'],
    queryFn: () => objectsApi.getObjectHistory(id!),
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useObjectDefects(id: number | undefined, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: [OBJECT_QUERY_KEY, id, 'defects', page, pageSize],
    queryFn: () => objectsApi.getObjectDefects(id!, page, pageSize),
    enabled: !!id,
    staleTime: 30000,
  });
}
