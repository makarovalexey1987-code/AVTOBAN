import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getDictionary,
  createDictionaryItem,
  updateDictionaryItem,
  deleteDictionaryItem,
  getStatusTransitions,
  updateStatusTransition,
  getDeadlineConfigs,
  updateDeadlineConfig,
} from '../api';
import type { DictionaryItem, DictionaryType, StatusTransition, DeadlineConfig } from '../types';

const DICTIONARY_KEY = 'admin-dictionary';
const STATUS_TRANSITIONS_KEY = 'admin-status-transitions';
const DEADLINE_CONFIGS_KEY = 'admin-deadline-configs';

export function useDictionary(type: DictionaryType) {
  return useQuery({
    queryKey: [DICTIONARY_KEY, type],
    queryFn: () => getDictionary(type),
  });
}

export function useCreateDictionaryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      type,
      data,
    }: {
      type: DictionaryType;
      data: Omit<DictionaryItem, 'id'>;
    }) => createDictionaryItem(type, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DICTIONARY_KEY, variables.type] });
    },
  });
}

export function useUpdateDictionaryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      type,
      id,
      data,
    }: {
      type: DictionaryType;
      id: number;
      data: Partial<DictionaryItem>;
    }) => updateDictionaryItem(type, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DICTIONARY_KEY, variables.type] });
    },
  });
}

export function useDeleteDictionaryItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ type, id }: { type: DictionaryType; id: number }) =>
      deleteDictionaryItem(type, id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DICTIONARY_KEY, variables.type] });
    },
  });
}

export function useStatusTransitions() {
  return useQuery({
    queryKey: [STATUS_TRANSITIONS_KEY],
    queryFn: getStatusTransitions,
  });
}

export function useUpdateStatusTransition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<StatusTransition> }) =>
      updateStatusTransition(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STATUS_TRANSITIONS_KEY] });
    },
  });
}

export function useDeadlineConfigs() {
  return useQuery({
    queryKey: [DEADLINE_CONFIGS_KEY],
    queryFn: getDeadlineConfigs,
  });
}

export function useUpdateDeadlineConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DeadlineConfig> }) =>
      updateDeadlineConfig(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DEADLINE_CONFIGS_KEY] });
    },
  });
}
