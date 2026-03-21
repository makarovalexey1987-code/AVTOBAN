import { AlertTriangle, ArrowUp } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

type EscalationLevel = 1 | 2 | 3;

interface EscalationBadgeProps {
  level: EscalationLevel;
  className?: string;
  showLabel?: boolean;
}

const levelConfig: Record<EscalationLevel, { label: string; colorClass: string }> = {
  1: {
    label: 'Уровень 1',
    colorClass: 'bg-warning-100 text-warning-700 dark:bg-warning-900/50 dark:text-warning-400',
  },
  2: {
    label: 'Уровень 2',
    colorClass: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-400',
  },
  3: {
    label: 'Уровень 3',
    colorClass: 'bg-danger-100 text-danger-700 dark:bg-danger-900/50 dark:text-danger-400',
  },
};

export function EscalationBadge({ level, className, showLabel = true }: EscalationBadgeProps) {
  const config = levelConfig[level];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        config.colorClass,
        className
      )}
    >
      {level === 3 ? (
        <AlertTriangle className="h-3 w-3" />
      ) : (
        <ArrowUp className="h-3 w-3" />
      )}
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}
