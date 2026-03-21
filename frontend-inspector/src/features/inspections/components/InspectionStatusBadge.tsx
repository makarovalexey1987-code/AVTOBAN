import { cn } from '@/shared/lib/cn';
import { getContrastTextColor } from '@/shared/lib/getContrastColor';
import type { InspectionStatus } from '../types';

interface InspectionStatusBadgeProps {
  status: InspectionStatus;
  className?: string;
}

export function InspectionStatusBadge({ status, className }: InspectionStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        className
      )}
      style={{
        backgroundColor: `${status.color}20`,
        color: getContrastTextColor(status.color),
      }}
    >
      {status.name}
    </span>
  );
}
