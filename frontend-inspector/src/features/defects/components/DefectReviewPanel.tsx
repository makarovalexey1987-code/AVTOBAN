import { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Button, Card } from '@/shared/ui';
import type { Defect } from '../types';
import { ConfirmClosureModal } from './ConfirmClosureModal';
import { RejectClosureModal } from './RejectClosureModal';

interface DefectReviewPanelProps {
  defect: Defect;
  onConfirm: (comment?: string) => Promise<void> | void;
  onReject: (comment: string) => Promise<void> | void;
  isLoading?: boolean;
  hasMedia?: boolean;
}

export function DefectReviewPanel({
  defect,
  onConfirm,
  onReject,
  isLoading = false,
  hasMedia = true,
}: DefectReviewPanelProps) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const statusCode = (defect.status?.code ?? defect.status_code ?? '').toUpperCase();
  const canReview = statusCode === 'ON_REVIEW';

  if (!canReview) {
    return null;
  }

  const handleConfirm = async (comment?: string) => {
    await onConfirm(comment);
    setShowConfirmModal(false);
  };

  const handleReject = async (comment: string) => {
    await onReject(comment);
    setShowRejectModal(false);
  };

  return (
    <>
      <Card className="border-primary-200 bg-primary-50 dark:border-primary-800 dark:bg-primary-900/20">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-primary-600" />
          <div className="flex-1">
            <h4 className="font-medium text-primary-800 dark:text-primary-200">
              Требуется проверка
            </h4>
            <p className="mt-1 text-sm text-primary-700 dark:text-primary-300">
              Подрядчик заявил об устранении дефекта. Проверьте результаты работ и примите
              решение.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() => setShowConfirmModal(true)}
                disabled={isLoading || !hasMedia}
                className="bg-success-600 hover:bg-success-700"
                data-testid="defect-confirm-resolution"
                title={
                  !hasMedia
                    ? 'Добавьте факт подтверждения через ФОТО или Видео. Откройте дефект и добавьте файл на вкладке Медиа.'
                    : undefined
                }
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Подтвердить закрытие
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowRejectModal(true)}
                disabled={isLoading}
                className="border-danger-300 text-danger-600 hover:bg-danger-50"
                data-testid="defect-reject-resolution"
              >
                <XCircle className="mr-2 h-4 w-4" />
                Отклонить
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <ConfirmClosureModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirm}
        isLoading={isLoading}
      />

      <RejectClosureModal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onReject={handleReject}
        isLoading={isLoading}
      />
    </>
  );
}
