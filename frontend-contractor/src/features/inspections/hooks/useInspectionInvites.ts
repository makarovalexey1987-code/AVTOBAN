import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchInspectionInvites, fetchInspection, confirmParticipation } from '../api';
import { useUIStore } from '@/app/store/uiStore';
import type { ConfirmParticipationDto } from '@/shared/types/inspection';

export function useInspectionInvites() {
  return useQuery({
    queryKey: ['inspections', 'invites'],
    queryFn: () => fetchInspectionInvites(),
  });
}

export function useInspection(id: string) {
  return useQuery({
    queryKey: ['inspections', id],
    queryFn: () => fetchInspection(id),
    enabled: !!id,
  });
}

export function useConfirmParticipation(inspectionId: string) {
  const queryClient = useQueryClient();
  const { addToast } = useUIStore();

  return useMutation({
    mutationFn: (data?: ConfirmParticipationDto) => confirmParticipation(inspectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Участие подтверждено',
        message: 'Ваше участие в осмотре подтверждено',
      });
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Ошибка',
        message: error instanceof Error ? error.message : 'Не удалось подтвердить участие',
      });
    },
  });
}
