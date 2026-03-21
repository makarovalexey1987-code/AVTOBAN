import { useState } from 'react';
import { XCircle } from 'lucide-react';
import { Modal, Button } from '@/shared/ui';

interface RejectClosureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReject: (comment: string) => void;
  isLoading?: boolean;
}

export function RejectClosureModal({
  isOpen,
  onClose,
  onReject,
  isLoading = false,
}: RejectClosureModalProps) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleReject = () => {
    if (!comment.trim()) {
      setError('Укажите причину отклонения');
      return;
    }
    onReject(comment);
  };

  const handleClose = () => {
    setComment('');
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Отклонение закрытия" size="md">
      <div className="space-y-4">
        <p className="text-[rgb(var(--color-text-secondary))]">
          Укажите причину, по которой работы не могут быть приняты. Дефект будет возвращен
          подрядчику на доработку.
        </p>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Причина отклонения <span className="text-danger-500">*</span>
          </label>
          <textarea
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              setError(null);
            }}
            placeholder="Опишите причину отклонения..."
            rows={4}
            className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))] placeholder:text-[rgb(var(--color-text-secondary))]"
          />
          {error && <p className="mt-1 text-sm text-danger-600">{error}</p>}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Отмена
          </Button>
          <Button
            onClick={handleReject}
            disabled={isLoading}
            className="bg-danger-600 hover:bg-danger-700"
          >
            <XCircle className="mr-2 h-4 w-4" />
            Отклонить
          </Button>
        </div>
      </div>
    </Modal>
  );
}
