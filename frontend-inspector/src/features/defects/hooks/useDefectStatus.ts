import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  changeStatus,
  acceptWork,
  assignContractor,
  initiateDispute,
  resolveDefectDispute,
  submitResolution,
  confirmClosure,
  rejectClosure,
  getDefectHistory,
  getStatuses,
} from '../api';
import { DEFECTS_QUERY_KEY } from './useDefects';
import { DEFECT_QUERY_KEY } from './useDefect';

export const DEFECT_HISTORY_QUERY_KEY = 'defect-history';
export const DEFECT_STATUSES_QUERY_KEY = 'defect-statuses';

export function useDefectHistory(id: string | undefined) {
  return useQuery({
    queryKey: [DEFECT_HISTORY_QUERY_KEY, id],
    queryFn: () => getDefectHistory(id!),
    enabled: !!id,
  });
}

export function useStatuses() {
  return useQuery({
    queryKey: [DEFECT_STATUSES_QUERY_KEY],
    queryFn: getStatuses,
    staleTime: 1000 * 60 * 60,
  });
}

export function useChangeStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      statusId,
      comment,
    }: {
      id: string;
      statusId: string;
      comment?: string;
    }) => changeStatus(id, statusId, comment),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_HISTORY_QUERY_KEY, variables.id] });
    },
  });
}

export function useAcceptWork() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => acceptWork(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_HISTORY_QUERY_KEY, id] });
    },
  });
}

export function useAssignContractor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, contractorId }: { id: string; contractorId: number }) =>
      assignContractor(id, contractorId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_HISTORY_QUERY_KEY, variables.id] });
    },
  });
}

export function useInitiateDispute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      initiateDispute(id, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_HISTORY_QUERY_KEY, variables.id] });
    },
  });
}

export function useResolveDefectDispute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      outcome,
      resolution,
    }: {
      id: string;
      outcome: 'return_to_work' | 'reject';
      resolution: string;
    }) => resolveDefectDispute(id, { outcome, resolution }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_HISTORY_QUERY_KEY, variables.id] });
    },
  });
}

export function useSubmitResolution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment?: string }) =>
      submitResolution(id, comment),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_HISTORY_QUERY_KEY, variables.id] });
    },
  });
}

export function useConfirmClosure() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment?: string }) =>
      confirmClosure(id, comment),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_HISTORY_QUERY_KEY, variables.id] });
    },
  });
}

export function useRejectClosure() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      rejectClosure(id, comment),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [DEFECT_HISTORY_QUERY_KEY, variables.id] });
    },
  });
}
