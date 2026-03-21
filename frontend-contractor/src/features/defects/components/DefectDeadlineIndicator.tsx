import { Clock, AlertTriangle, AlertCircle } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { formatDeadline } from '@/shared/lib/formatters';

interface DefectDeadlineIndicatorProps {
  deadline: string | undefined | null;
  className?: string;
}

export function DefectDeadlineIndicator({ deadline, className }: DefectDeadlineIndicatorProps) {
  const { text, isOverdue, isUrgent } = formatDeadline(deadline);

  const Icon = isOverdue ? AlertCircle : isUrgent ? AlertTriangle : Clock;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        isOverdue && 'bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-400',
        isUrgent && !isOverdue && 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400',
        !isOverdue && !isUrgent && 'bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-300',
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{text}</span>
    </div>
  );
}
