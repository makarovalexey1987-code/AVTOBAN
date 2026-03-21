import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal, Button, Textarea } from '@/shared/ui';
import { initiateDisputeSchema, type InitiateDisputeFormData } from '../types';

interface InitiateDisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: InitiateDisputeFormData) => void;
  isSubmitting?: boolean;
  defectTitle?: string;
}

export function InitiateDisputeModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  defectTitle,
}: InitiateDisputeModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InitiateDisputeFormData>({
    resolver: zodResolver(initiateDisputeSchema),
    defaultValues: {
      reason: '',
    },
  });

  const handleFormSubmit = (data: InitiateDisputeFormData) => {
    onSubmit(data);
    reset();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Инициировать спор" size="lg">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {defectTitle && (
          <div className="rounded-lg bg-[rgb(var(--color-bg-secondary))] p-3">
            <p className="text-sm text-[rgb(var(--color-text-secondary))]">Дефект:</p>
            <p className="font-medium text-[rgb(var(--color-text))]">{defectTitle}</p>
          </div>
        )}

        <Textarea
          {...register('reason')}
          label="Причина спора"
          placeholder="Подробно опишите, почему вы оспариваете этот дефект..."
          error={errors.reason?.message}
          rows={5}
        />

        <p className="text-xs text-[rgb(var(--color-text-secondary))]">
          Укажите подробное обоснование, почему этот дефект не должен быть назначен вам или почему требования некорректны.
        </p>

        <div className="flex gap-3">
          <Button type="button" variant="secondary" onClick={handleClose} className="flex-1">
            Отмена
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting} className="flex-1">
            Отправить спор
          </Button>
        </div>
      </form>
    </Modal>
  );
}
