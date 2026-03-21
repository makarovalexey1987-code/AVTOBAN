import { useQuery } from '@tanstack/react-query';
import { getDefect } from '../api';

export const DEFECT_QUERY_KEY = 'defect';

export function useDefect(id: string | undefined) {
  return useQuery({
    queryKey: [DEFECT_QUERY_KEY, id],
    queryFn: () => getDefect(id!),
    enabled: !!id,
    retry: (failureCount, error) => {
      const status = (error as { status?: number })?.status;
      if (status === 404) return false;
      return failureCount < 3;
    },
  });
}
