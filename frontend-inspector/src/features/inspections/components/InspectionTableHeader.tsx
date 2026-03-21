import { ArrowDown, ArrowUp } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface InspectionTableHeaderProps {
  ordering: string;
  onOrderingChange: (field: string) => void;
}

function SortIcon({ field, currentOrdering }: { field: string; currentOrdering: string }) {
  const isActive = currentOrdering === field || currentOrdering === `-${field}`;
  const isDesc = currentOrdering.startsWith('-');
  if (!isActive) return null;
  return isDesc ? (
    <ArrowDown className="ml-1 h-3.5 w-3.5 shrink-0 opacity-70" />
  ) : (
    <ArrowUp className="ml-1 h-3.5 w-3.5 shrink-0 opacity-70" />
  );
}

export function InspectionTableHeader({ ordering, onOrderingChange }: InspectionTableHeaderProps) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/80 px-4 py-3">
      <span className="w-10 shrink-0 text-right text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))]">
        #
      </span>

      <button
        type="button"
        onClick={() => onOrderingChange('code')}
        className="flex w-28 shrink-0 cursor-pointer items-center text-left text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))]"
      >
        Код
        <SortIcon field="code" currentOrdering={ordering} />
      </button>

      <span className="min-w-0 flex-1 truncate text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))]">
        Название
      </span>

      <span className="hidden w-40 shrink-0 truncate text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] sm:block">
        Объект
      </span>

      <span className="hidden w-28 shrink-0 text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] lg:block">
        Статус
      </span>

      <button
        type="button"
        onClick={() => onOrderingChange('planned_date')}
        className={cn(
          'hidden w-24 shrink-0 items-center justify-end gap-0.5 text-right text-xs font-medium uppercase tracking-wide transition-colors lg:flex',
          'cursor-pointer text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
        )}
      >
        Дата
        <SortIcon field="planned_date" currentOrdering={ordering} />
      </button>

      <span className="hidden w-16 shrink-0 text-right text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] lg:block">
        Время
      </span>

      <span className="hidden w-16 shrink-0 text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] xl:block">
        Участники
      </span>
    </div>
  );
}
