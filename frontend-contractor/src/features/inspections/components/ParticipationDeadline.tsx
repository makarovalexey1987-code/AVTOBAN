import { Clock, AlertTriangle, AlertCircle } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { formatDeadline } from '@/shared/lib/formatters';

interface ParticipationDeadlineProps {
  deadline: string;
  className?: string;
}

export function ParticipationDeadline({ deadline, className }: ParticipationDeadlineProps) {
  const { text, isOverdue, isUrgent } = formatDeadline(deadline);

  const Icon = isOverdue ? AlertCircle : isUrgent ? AlertTriangle : Clock;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        isOverdue && 'bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-400',
        isUrgent && !isOverdue && 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400',
        !isOverdue &&
          !isUrgent &&
          'border border-secondary-200/90 bg-transparent font-normal text-secondary-600 dark:border-secondary-700 dark:text-secondary-400',
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>Подтвердить до: {text}</span>
    </div>
  );
}
