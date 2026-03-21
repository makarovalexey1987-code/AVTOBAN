import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createDefect, copyDefect, createFromTemplate } from '../api';
import type { CreateDefectData } from '../types';
import { DEFECTS_QUERY_KEY } from './useDefects';

export function useCreateDefect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDefectData) => createDefect(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
    },
  });
}

export function useCopyDefect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => copyDefect(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
    },
  });
}

export function useCreateFromTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      templateId,
      data,
    }: {
      templateId: number;
      data: Partial<CreateDefectData>;
    }) => createFromTemplate(templateId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
    },
  });
}
