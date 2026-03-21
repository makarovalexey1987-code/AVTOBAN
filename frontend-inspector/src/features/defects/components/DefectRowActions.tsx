import { useState } from 'react';
import { Copy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui';
import { useConfirmClosure, useRejectClosure } from '../hooks';
import type { Defect } from '../types';
import { ConfirmClosureModal } from './ConfirmClosureModal';
import { RejectClosureModal } from './RejectClosureModal';
import { SendToContractorControl } from './SendToContractorControl';
import { useUIStore } from '@/app/store/uiStore';

interface DefectRowActionsProps {
  defect: Defect;
}

function normalizeStatusCode(defect: Defect): string {
  const raw = defect.status?.code ?? defect.status_code ?? '';
  return String(raw).toUpperCase();
}

export function DefectRowActions({ defect }: DefectRowActionsProps) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const addToast = useUIStore((s) => s.addToast);
  const confirmClosure = useConfirmClosure();
  const rejectClosure = useRejectClosure();

  const statusCode = normalizeStatusCode(defect);
  const canReview = statusCode === 'ON_REVIEW';
  const hasMedia =
    (defect.media_count ?? 0) > 0 || (defect.media?.length ?? 0) > 0;

  return (
    <>
      <SendToContractorControl defect={defect} />

      {canReview && (
        <>
          <Button
            type="button"
            size="sm"
            onClick={() => setShowConfirmModal(true)}
            disabled={confirmClosure.isPending || !hasMedia}
            title={
              !hasMedia
                ? 'Добавьте факт подтверждения через ФОТО или Видео. Откройте дефект и добавьте файл на вкладке Медиа.'
                : undefined
            }
          >
            Принять
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setShowRejectModal(true)}
            disabled={rejectClosure.isPending}
          >
            Отклонить
          </Button>
        </>
      )}

      <Link to={`/defects/new?copy=${defect.id}`} onClick={(event) => event.stopPropagation()}>
        <Button type="button" variant="secondary" size="sm">
          <Copy className="h-3.5 w-3.5" />
        </Button>
      </Link>

      <ConfirmClosureModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={(comment) =>
          confirmClosure.mutate(
            { id: defect.id, comment },
            {
              onSuccess: () => setShowConfirmModal(false),
              onError: (err) =>
                addToast({
                  type: 'error',
                  title: 'Ошибка подтверждения закрытия',
                  message: err instanceof Error ? err.message : 'Не удалось подтвердить закрытие дефекта',
                }),
            }
          )
        }
        isLoading={confirmClosure.isPending}
      />

      <RejectClosureModal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onReject={(comment) =>
          rejectClosure.mutate(
            { id: defect.id, comment },
            {
              onSuccess: () => setShowRejectModal(false),
              onError: (err) =>
                addToast({
                  type: 'error',
                  title: 'Ошибка отклонения закрытия',
                  message: err instanceof Error ? err.message : 'Не удалось отклонить закрытие дефекта',
                }),
            }
          )
        }
        isLoading={rejectClosure.isPending}
      />
    </>
  );
}
