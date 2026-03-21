import { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { Modal, Button } from '@/shared/ui';

interface ConfirmClosureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (comment?: string) => void;
  isLoading?: boolean;
}

export function ConfirmClosureModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: ConfirmClosureModalProps) {
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!isOpen) setComment('');
  }, [isOpen]);

  const handleConfirm = () => {
    onConfirm(comment || undefined);
  };

  const handleClose = () => {
    setComment('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Подтверждение закрытия" size="md">
      <div className="space-y-4">
        <p className="text-[rgb(var(--color-text-secondary))]">
          Вы подтверждаете, что дефект устранен и работы выполнены качественно?
        </p>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Комментарий (необязательно)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Добавьте комментарий при необходимости..."
            rows={3}
            className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))] placeholder:text-[rgb(var(--color-text-secondary))]"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
            Отмена
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className="bg-success-600 hover:bg-success-700"
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Подтвердить
          </Button>
        </div>
      </div>
    </Modal>
  );
}
