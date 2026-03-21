import { useMutation, useQueryClient } from '@tanstack/react-query';
import { acceptDefect, initiateDispute, submitResolution, uploadDefectMediaFromFile } from '../api';
import { useUIStore } from '@/app/store/uiStore';
import type { SubmitResolutionDto } from '@/shared/types/defect';

export function useDefectActions(defectId: string) {
  const queryClient = useQueryClient();
  const { addToast } = useUIStore();

  const acceptMutation = useMutation({
    mutationFn: () => acceptDefect(defectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['defects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Дефект принят',
        message: 'Дефект принят в работу',
      });
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Ошибка',
        message: error instanceof Error ? error.message : 'Не удалось принять дефект',
      });
    },
  });

  const disputeMutation = useMutation({
    mutationFn: (reason: string) => initiateDispute(defectId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['defects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Спор создан',
        message: 'Спор по дефекту успешно создан',
      });
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Ошибка',
        message: error instanceof Error ? error.message : 'Не удалось создать спор',
      });
    },
  });

  const submitResolutionMutation = useMutation({
    mutationFn: async (data: SubmitResolutionDto & { files?: File[] }) => {
      const files = data.files ?? [];
      for (const file of files) {
        await uploadDefectMediaFromFile(defectId, file);
      }
      const { files: _files, ...dto } = data;
      return submitResolution(defectId, dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['defects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Решение отправлено',
        message: 'Решение отправлено на проверку',
      });
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Ошибка',
        message: error instanceof Error ? error.message : 'Не удалось отправить решение',
      });
    },
  });

  return {
    accept: acceptMutation.mutate,
    isAccepting: acceptMutation.isPending,
    dispute: disputeMutation.mutate,
    isDisputing: disputeMutation.isPending,
    submitResolution: submitResolutionMutation.mutate,
    isSubmittingResolution: submitResolutionMutation.isPending,
  };
}
