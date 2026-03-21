import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDefect } from '../api';
import type { UpdateDefectData } from '../types';
import { DEFECTS_QUERY_KEY } from './useDefects';
import { DEFECT_QUERY_KEY } from './useDefect';

export function useUpdateDefect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDefectData }) =>
      updateDefect(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.id] });
    },
  });
}
