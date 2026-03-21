import { LayoutGrid, List } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export type ViewMode = 'compact' | 'detailed';

interface ViewToggleProps {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
  className?: string;
}

export function ViewToggle({ value, onChange, className }: ViewToggleProps) {
  return (
    <div
      className={cn(
        'inline-flex rounded-lg border border-[rgb(var(--color-border))] p-0.5',
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChange('compact')}
        className={cn(
          'rounded-md px-2.5 py-1.5 transition-all duration-200',
          value === 'compact'
            ? 'bg-primary-500 text-white'
            : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]'
        )}
        title="Компактный вид"
      >
        <List className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onChange('detailed')}
        className={cn(
          'rounded-md px-2.5 py-1.5 transition-all duration-200',
          value === 'detailed'
            ? 'bg-primary-500 text-white'
            : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]'
        )}
        title="Детальный вид"
      >
        <LayoutGrid className="h-4 w-4" />
      </button>
    </div>
  );
}
