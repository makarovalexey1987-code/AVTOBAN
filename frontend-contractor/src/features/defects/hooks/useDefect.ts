import { useQuery } from '@tanstack/react-query';
import { fetchDefect, fetchDefectHistory } from '../api';

export function useDefect(id: string) {
  const defectQuery = useQuery({
    queryKey: ['defects', id],
    queryFn: () => fetchDefect(id),
    enabled: !!id,
    retry: (failureCount, error) => {
      const status = (error as { status?: number })?.status;
      if (status === 404) return false;
      return failureCount < 3;
    },
  });

  const historyQuery = useQuery({
    queryKey: ['defects', id, 'history'],
    queryFn: () => fetchDefectHistory(id),
    enabled: !!id && !!defectQuery.data,
    retry: (failureCount, error) => {
      const status = (error as { status?: number })?.status;
      if (status === 404) return false;
      return failureCount < 3;
    },
  });

  return {
    defect: defectQuery.data,
    history: historyQuery.data,
    isLoading: defectQuery.isLoading,
    isHistoryLoading: historyQuery.isLoading,
    error: defectQuery.error,
  };
}
