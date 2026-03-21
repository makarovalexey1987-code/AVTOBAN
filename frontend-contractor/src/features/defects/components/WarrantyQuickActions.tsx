import { Play, MessageSquare, Send } from 'lucide-react';
import { Button } from '@/shared/ui';
import type { Defect, DefectStatus } from '@/shared/types/defect';

interface WarrantyQuickActionsProps {
  defect: Defect;
  onAccept?: () => void;
  onDispute?: () => void;
  onSubmitResolution?: () => void;
  isAccepting?: boolean;
  isSubmitting?: boolean;
}

export function WarrantyQuickActions({
  defect,
  onAccept,
  onDispute,
  onSubmitResolution,
  isAccepting,
  isSubmitting,
}: WarrantyQuickActionsProps) {
  if (!defect.isWarrantyCase) return null;

  const status = defect.status as DefectStatus;
  const canShowActions = status === 'assigned' || status === 'in_progress';
  if (!canShowActions) return null;

  if (status === 'assigned') {
    return (
      <div className="flex gap-2">
        <Button
          variant="success"
          size="sm"
          onClick={onAccept}
          isLoading={isAccepting}
          leftIcon={<Play className="h-4 w-4" />}
          className="flex-1"
          data-testid="warranty-accept"
        >
          Принять
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onDispute}
          leftIcon={<MessageSquare className="h-4 w-4" />}
          data-testid="warranty-dispute"
        >
          Оспорить
        </Button>
      </div>
    );
  }

  if (status === 'in_progress') {
    return (
      <Button
        variant="success"
        size="sm"
        onClick={onSubmitResolution}
        isLoading={isSubmitting}
        leftIcon={<Send className="h-4 w-4" />}
        className="w-full"
        data-testid="warranty-submit-resolution"
      >
        Подтвердить устранение
      </Button>
    );
  }

  return null;
}
