import { Check } from 'lucide-react';
import { Button } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';

interface ConfirmParticipationButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function ConfirmParticipationButton({
  onClick,
  isLoading,
  disabled,
  className,
}: ConfirmParticipationButtonProps) {
  return (
    <Button
      variant="success"
      onClick={onClick}
      isLoading={isLoading}
      disabled={disabled}
      leftIcon={<Check className="h-4 w-4" />}
      className={cn('w-full', className)}
    >
      Подтвердить участие
    </Button>
  );
}
