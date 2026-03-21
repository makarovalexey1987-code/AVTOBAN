import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal, Button, Textarea, Input, FileUpload } from '@/shared/ui';
import { submitResolutionSchema, type SubmitResolutionFormData } from '../types';

interface SubmitResolutionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: SubmitResolutionFormData & { files: File[] }) => void;
  isSubmitting?: boolean;
}

export function SubmitResolutionForm({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}: SubmitResolutionFormProps) {
  const [files, setFiles] = useState<File[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubmitResolutionFormData>({
    resolver: zodResolver(submitResolutionSchema),
    defaultValues: {
      comment: '',
      actualCompletionDate: new Date().toISOString().split('T')[0],
    },
  });

  const handleFormSubmit = (data: SubmitResolutionFormData) => {
    onSubmit({ ...data, files });
    reset();
    setFiles([]);
  };

  const handleClose = () => {
    reset();
    setFiles([]);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Отправка решения" size="lg">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <Textarea
          {...register('comment')}
          label="Описание выполненных работ"
          placeholder="Опишите, что было сделано для устранения дефекта..."
          error={errors.comment?.message}
          rows={4}
        />

        <Input
          {...register('actualCompletionDate')}
          type="date"
          label="Фактическая дата выполнения"
          error={errors.actualCompletionDate?.message}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Подтверждение (фото/видео)
          </label>
          <FileUpload
            accept="image/*,video/*"
            multiple
            maxFiles={10}
            maxSize={50 * 1024 * 1024}
            onFilesSelected={setFiles}
          />
        </div>

        <p className="text-xs text-[rgb(var(--color-text-secondary))]">
          Приложите фото или видео, подтверждающие устранение дефекта. Решение будет отправлено инспектору на проверку.
        </p>

        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={handleClose} className="flex-1">
            Отмена
          </Button>
          <Button
            type="submit"
            variant="success"
            isLoading={isSubmitting}
            disabled={files.length === 0}
            className="flex-1"
            data-testid="defect-submit-resolution"
          >
            Отправить на проверку
          </Button>
        </div>
      </form>
    </Modal>
  );
}
