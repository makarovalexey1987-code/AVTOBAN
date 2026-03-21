import { Play, CheckCircle, XCircle, Edit } from 'lucide-react';
import { Button } from '@/shared/ui';
import type { InspectionStatus } from '../types';

interface InspectionActionsMenuProps {
  status: InspectionStatus;
  onStart: () => void;
  onComplete: () => void;
  onCancel: () => void;
  onEdit: () => void;
  isStarting?: boolean;
}

export function InspectionActionsMenu({
  status,
  onStart,
  onComplete,
  onCancel,
  onEdit,
  isStarting = false,
}: InspectionActionsMenuProps) {
  const statusCode = status.code;

  const canStart = ['PLANNED', 'SCHEDULED', 'INVITED', 'CONFIRMED'].includes(statusCode);
  const canComplete = statusCode === 'IN_PROGRESS';
  const canCancel = statusCode !== 'COMPLETED' && statusCode !== 'CANCELLED';
  const canEdit = statusCode !== 'COMPLETED' && statusCode !== 'CANCELLED';

  const hasActions = canStart || canComplete || canCancel || canEdit;

  if (!hasActions) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {canStart && (
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Play className="h-4 w-4" />}
          onClick={onStart}
          disabled={isStarting}
          isLoading={isStarting}
        >
          Начать осмотр
        </Button>
      )}
      {canComplete && (
        <Button
          variant="success"
          size="sm"
          leftIcon={<CheckCircle className="h-4 w-4" />}
          onClick={onComplete}
        >
          Завершить осмотр
        </Button>
      )}
      {canEdit && (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Edit className="h-4 w-4" />}
          onClick={onEdit}
        >
          Редактировать
        </Button>
      )}
      {canCancel && (
        <Button
          variant="danger"
          size="sm"
          leftIcon={<XCircle className="h-4 w-4" />}
          onClick={onCancel}
          className="ml-2 border-l border-[rgb(var(--color-border))] pl-2"
        >
          Отменить осмотр
        </Button>
      )}
    </div>
  );
}
