import { useMutation, useQueryClient } from '@tanstack/react-query';
import { objectsApi } from '../api';
import { OBJECTS_QUERY_KEY } from './useObjects';
import { OBJECT_QUERY_KEY } from './useObject';
import type { UpdateObjectDto } from '../types';

export function useUpdateObject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateObjectDto }) =>
      objectsApi.updateObject(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [OBJECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [OBJECT_QUERY_KEY, variables.id] });
    },
  });
}

export function useArchiveObject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => objectsApi.archiveObject(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [OBJECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [OBJECT_QUERY_KEY, id] });
    },
  });
}

export function useRestoreObject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => objectsApi.restoreObject(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [OBJECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [OBJECT_QUERY_KEY, id] });
    },
  });
}
