import { ArrowDown, ArrowUp } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface DefectTableHeaderProps {
  ordering: string;
  onOrderingChange: (field: string) => void;
}

function SortIcon({ field, currentOrdering }: { field: string; currentOrdering: string }) {
  const isActive = currentOrdering === field || currentOrdering === `-${field}`;
  const isDesc = currentOrdering === `-${field}`;

  if (!isActive) return null;

  return isDesc ? (
    <ArrowDown className="ml-1 h-3.5 w-3.5 shrink-0 opacity-70" />
  ) : (
    <ArrowUp className="ml-1 h-3.5 w-3.5 shrink-0 opacity-70" />
  );
}

export function DefectTableHeader({ ordering, onOrderingChange }: DefectTableHeaderProps) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/80 px-4 py-3">
      <span className="w-8 shrink-0 text-right text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))]">
        #
      </span>

      <button
        type="button"
        onClick={() => onOrderingChange('code')}
        className="flex w-20 shrink-0 items-center text-left text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))]"
      >
        Код
        <SortIcon field="code" currentOrdering={ordering} />
      </button>

      <span className="min-w-0 flex-1 truncate text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))]">
        Описание
      </span>

      <button
        type="button"
        onClick={() => onOrderingChange('object__name')}
        className="hidden w-32 shrink-0 items-center text-left text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))] lg:flex"
      >
        Объект
        <SortIcon field="object__name" currentOrdering={ordering} />
      </button>

      <span className="hidden w-32 shrink-0 truncate text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] xl:block">
        Дорожная привязка
      </span>

      <button
        type="button"
        onClick={() => onOrderingChange('status__order')}
        className={cn(
          'hidden w-24 shrink-0 items-center text-xs font-medium uppercase tracking-wide transition-colors hover:text-[rgb(var(--color-text))] lg:flex',
          'text-[rgb(var(--color-text-secondary))]'
        )}
      >
        Статус
        <SortIcon field="status__order" currentOrdering={ordering} />
      </button>

      <button
        type="button"
        onClick={() => onOrderingChange('resolution_deadline')}
        className="hidden w-20 shrink-0 items-center justify-end text-right text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))] xl:flex"
      >
        Срок
        <SortIcon field="resolution_deadline" currentOrdering={ordering} />
      </button>

      <button
        type="button"
        onClick={() => onOrderingChange('assigned_contractor__name')}
        className="hidden w-28 shrink-0 items-center text-left text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))] 2xl:flex"
      >
        Подрядчик
        <SortIcon field="assigned_contractor__name" currentOrdering={ordering} />
      </button>

      <span className="hidden w-10 shrink-0 text-right text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] 2xl:block">
        Медиа
      </span>

      <span className="hidden w-28 shrink-0 text-right text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] xl:block">
        Действия
      </span>
    </div>
  );
}
