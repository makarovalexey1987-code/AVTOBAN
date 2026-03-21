import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  inviteParticipant,
  removeParticipant,
  confirmParticipation,
  declineParticipation,
  startInspection,
  completeInspection,
  addDefect,
  removeDefect,
  uploadMedia,
  deleteMedia,
  generateAct,
  downloadAct,
  getInspectionStatuses,
  getInspectionInviteOptions,
} from '../api';
import type { InviteParticipantData } from '../types';
import { INSPECTIONS_QUERY_KEY } from './useInspections';
import { INSPECTION_QUERY_KEY } from './useInspection';
import { INSPECTION_MEDIA_QUERY_KEY } from './useInspectionMedia';

export const INSPECTION_STATUSES_QUERY_KEY = 'inspection-statuses';
export const INSPECTION_INVITE_OPTIONS_QUERY_KEY = 'inspection-invite-options';

export function useInspectionInviteOptions(
  inspectionId: number | string | undefined,
  enabled: boolean
) {
  return useQuery({
    queryKey: [INSPECTION_INVITE_OPTIONS_QUERY_KEY, inspectionId],
    queryFn: () => getInspectionInviteOptions(inspectionId!),
    enabled: enabled && !!inspectionId,
    staleTime: 1000 * 60,
  });
}

export function useInspectionStatuses() {
  return useQuery({
    queryKey: [INSPECTION_STATUSES_QUERY_KEY],
    queryFn: getInspectionStatuses,
    staleTime: 1000 * 60 * 30,
  });
}

export function useInviteParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: InviteParticipantData }) =>
      inviteParticipant(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, variables.id] });
    },
  });
}

export function useRemoveParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      participantId,
    }: {
      inspectionId: number;
      participantId: number;
    }) => removeParticipant(inspectionId, participantId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEY, variables.inspectionId],
      });
    },
  });
}

export function useConfirmParticipation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => confirmParticipation(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [INSPECTIONS_QUERY_KEY] });
    },
  });
}

export function useDeclineParticipation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      declineParticipation(id, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [INSPECTIONS_QUERY_KEY] });
    },
  });
}

export function useStartInspection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => startInspection(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: [INSPECTIONS_QUERY_KEY] });
    },
  });
}

export function useCompleteInspection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, result_summary }: { id: number; result_summary: string }) =>
      completeInspection(id, result_summary),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [INSPECTIONS_QUERY_KEY] });
    },
  });
}

export function useAddDefect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      defectId,
      notes,
    }: {
      inspectionId: number;
      defectId: string;
      notes?: string;
    }) => addDefect(inspectionId, defectId, notes),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEY, variables.inspectionId],
      });
      queryClient.invalidateQueries({
        queryKey: [INSPECTION_MEDIA_QUERY_KEY, variables.inspectionId],
      });
    },
  });
}

export function useRemoveDefect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      defectId,
    }: {
      inspectionId: number;
      defectId: string;
    }) => removeDefect(inspectionId, defectId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEY, variables.inspectionId],
      });
      queryClient.invalidateQueries({
        queryKey: [INSPECTION_MEDIA_QUERY_KEY, variables.inspectionId],
      });
    },
  });
}

export function useUploadInspectionMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      files,
      onProgress,
    }: {
      id: number | string;
      files: File[];
      onProgress?: (progress: number) => void;
    }) => uploadMedia(id, files, onProgress),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({
        queryKey: [INSPECTION_MEDIA_QUERY_KEY, variables.id],
      });
    },
  });
}

export function useDeleteInspectionMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      mediaId,
    }: {
      inspectionId: number | string;
      mediaId: string;
    }) => deleteMedia(inspectionId, mediaId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEY, variables.inspectionId],
      });
      queryClient.invalidateQueries({
        queryKey: [INSPECTION_MEDIA_QUERY_KEY, variables.inspectionId],
      });
    },
  });
}

export function useGenerateAct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => generateAct(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEY, id] });
    },
  });
}

export function useDownloadAct() {
  return useMutation({
    mutationFn: async (id: number) => {
      const blob = await downloadAct(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `act-${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });
}
