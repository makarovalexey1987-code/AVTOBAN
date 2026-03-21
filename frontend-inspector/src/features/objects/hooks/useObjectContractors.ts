import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { objectsApi } from '../api';
import { OBJECT_QUERY_KEY } from './useObject';
import type { AddContractorDto } from '../types';

export function useObjectContractors(objectId: number | undefined) {
  return useQuery({
    queryKey: [OBJECT_QUERY_KEY, objectId, 'contractors'],
    queryFn: () => objectsApi.getObjectContractors(objectId!),
    enabled: !!objectId,
    staleTime: 30000,
  });
}

export function useAddObjectContractor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ objectId, data }: { objectId: number; data: AddContractorDto }) =>
      objectsApi.addObjectContractor(objectId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [OBJECT_QUERY_KEY, variables.objectId, 'contractors'],
      });
      queryClient.invalidateQueries({
        queryKey: [OBJECT_QUERY_KEY, variables.objectId],
      });
    },
  });
}

export function useRemoveObjectContractor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ objectId, contractorId }: { objectId: number; contractorId: number }) =>
      objectsApi.removeObjectContractor(objectId, contractorId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [OBJECT_QUERY_KEY, variables.objectId, 'contractors'],
      });
      queryClient.invalidateQueries({
        queryKey: [OBJECT_QUERY_KEY, variables.objectId],
      });
    },
  });
}

export function useObjectTypes() {
  return useQuery({
    queryKey: ['object-types'],
    queryFn: () => objectsApi.getObjectTypes(),
    staleTime: 300000,
  });
}

export function useContractors(search?: string) {
  return useQuery({
    queryKey: ['contractors', search],
    queryFn: () => objectsApi.getContractors(search),
    staleTime: 60000,
  });
}
