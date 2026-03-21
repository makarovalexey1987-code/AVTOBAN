import { Play } from 'lucide-react';
import { Button } from '@/shared/ui';

interface AcceptWorkButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export function AcceptWorkButton({ onClick, isLoading, disabled }: AcceptWorkButtonProps) {
  return (
    <Button
      variant="success"
      onClick={onClick}
      isLoading={isLoading}
      disabled={disabled}
      leftIcon={<Play className="h-4 w-4" />}
      className="flex-1"
      data-testid="defect-accept"
    >
      В работу
    </Button>
  );
}
