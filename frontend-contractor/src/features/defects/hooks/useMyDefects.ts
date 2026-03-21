import { useQuery } from '@tanstack/react-query';
import { fetchMyDefects } from '../api';
import type { QueryParams } from '@/shared/types/api';

export function useMyDefects(params?: QueryParams) {
  return useQuery({
    queryKey: ['defects', 'my', params],
    queryFn: () => fetchMyDefects(params),
  });
}
