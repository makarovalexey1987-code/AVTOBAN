import { LayoutDashboard, BarChart3 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export type AnalyticsViewMode = 'summary' | 'detailed';

interface AnalyticsViewToggleProps {
  value: AnalyticsViewMode;
  onChange: (value: AnalyticsViewMode) => void;
  className?: string;
}

export function AnalyticsViewToggle({
  value,
  onChange,
  className,
}: AnalyticsViewToggleProps) {
  return (
    <div
      className={cn(
        'inline-flex rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/50 p-1',
        className
      )}
      role="group"
      aria-label="Режим отображения"
    >
      <button
        type="button"
        onClick={() => onChange('summary')}
        className={cn(
          'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200',
          value === 'summary'
            ? 'bg-[rgb(var(--color-accent))] text-white shadow-sm'
            : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]'
        )}
        aria-pressed={value === 'summary'}
      >
        <LayoutDashboard className="h-4 w-4" />
        <span>Сводка</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('detailed')}
        className={cn(
          'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200',
          value === 'detailed'
            ? 'bg-[rgb(var(--color-accent))] text-white shadow-sm'
            : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]'
        )}
        aria-pressed={value === 'detailed'}
      >
        <BarChart3 className="h-4 w-4" />
        <span>Детальный</span>
      </button>
    </div>
  );
}
