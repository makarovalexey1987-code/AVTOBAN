import { AcceptWorkButton } from './AcceptWorkButton';
import { Button } from '@/shared/ui';
import { MessageSquare, Send } from 'lucide-react';
import type { DefectStatus } from '@/shared/types/defect';

interface DefectActionPanelProps {
  status: DefectStatus;
  onAccept: () => void;
  onDispute: () => void;
  onSubmitResolution: () => void;
  isAccepting?: boolean;
  isDisputing?: boolean;
}

export function DefectActionPanel({
  status,
  onAccept,
  onDispute,
  onSubmitResolution,
  isAccepting,
  isDisputing,
}: DefectActionPanelProps) {
  if (status === 'assigned') {
    return (
      <div className="flex gap-3">
        <AcceptWorkButton onClick={onAccept} isLoading={isAccepting} />
        <Button
          variant="secondary"
          onClick={onDispute}
          leftIcon={<MessageSquare className="h-4 w-4" />}
          className="flex-1"
          isLoading={isDisputing}
          disabled={isDisputing}
          data-testid="defect-dispute"
        >
          Спор
        </Button>
      </div>
    );
  }

  if (status === 'in_progress') {
    return (
      <Button
        variant="success"
        onClick={onSubmitResolution}
        leftIcon={<Send className="h-4 w-4" />}
        className="w-full"
      >
        Заявить об устранении
      </Button>
    );
  }

  return null;
}
