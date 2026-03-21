import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface FilterGroupProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function FilterGroup({ title, children, className }: FilterGroupProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-[rgb(var(--color-text-secondary))]">
        {title}
      </h4>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
