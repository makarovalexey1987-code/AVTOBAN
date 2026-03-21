import { useMutation, useQueryClient } from '@tanstack/react-query';
import { objectsApi } from '../api';
import { OBJECTS_QUERY_KEY } from './useObjects';
import type { CreateObjectDto } from '../types';

export function useCreateObject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateObjectDto) => objectsApi.createObject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [OBJECTS_QUERY_KEY] });
    },
  });
}
