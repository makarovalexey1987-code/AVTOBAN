import { useQuery } from '@tanstack/react-query';
import { getInspection } from '../api';

export const INSPECTION_QUERY_KEY = 'inspection';

export function useInspection(id: string | number | undefined) {
  const isValidId =
    id !== undefined &&
    id !== null &&
    (typeof id === 'string' ? id.trim().length > 0 : !Number.isNaN(id));
  return useQuery({
    queryKey: [INSPECTION_QUERY_KEY, id],
    queryFn: () => getInspection(id!),
    enabled: isValidId,
  });
}
