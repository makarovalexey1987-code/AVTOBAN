import { cn } from '@/shared/lib/cn';
import { getContrastTextColor } from '@/shared/lib/getContrastColor';

interface DefectStatusBadgeProps {
  status: { name: string; color: string };
  className?: string;
}

export function DefectStatusBadge({ status, className }: DefectStatusBadgeProps) {
  const name = status?.name ?? '—';
  const color = status?.color ?? '#6b7280';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        className
      )}
      style={{
        backgroundColor: `${color}20`,
        color: getContrastTextColor(color),
      }}
    >
      {name}
    </span>
  );
}
