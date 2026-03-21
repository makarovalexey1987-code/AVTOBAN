import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createInspection, updateInspection, cancelInspection } from '../api';
import type { CreateInspectionData, UpdateInspectionData } from '../types';
import { INSPECTIONS_QUERY_KEY } from './useInspections';
import { INSPECTION_QUERY_KEY } from './useInspection';

export function useCreateInspection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateInspectionData) => createInspection(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [INSPECTIONS_QUERY_KEY] });
    },
  });
}

export function useUpdateInspection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateInspectionData }) =>
      updateInspection(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, variables.id] });
    },
  });
}

export function useCancelInspection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => cancelInspection(id, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, variables.id] });
    },
  });
}
