import { X } from 'lucide-react';
import { Button } from './Button';

interface ActiveFiltersBarProps<T extends object> {
  filters: T;
  labels: Partial<Record<keyof T, string>>;
  onRemove: (key: keyof T) => void;
  onClear: () => void;
  getDisplayValue?: (key: keyof T, value: unknown) => string;
}

function isActiveValue(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  return true;
}

export function ActiveFiltersBar<T extends object>({
  filters,
  labels,
  onRemove,
  onClear,
  getDisplayValue,
}: ActiveFiltersBarProps<T>) {
  const activeEntries = (Object.entries(filters) as [keyof T, unknown][]).filter(
    ([key, value]) => key !== 'ordering' && isActiveValue(value)
  );

  if (activeEntries.length === 0) return null;

  const formatValue = (key: keyof T, value: unknown): string => {
    if (getDisplayValue) return getDisplayValue(key, value);
    if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
    return String(value);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeEntries.map(([key, value]) => (
        <span
          key={String(key)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/80 px-3 py-1.5 text-sm text-[rgb(var(--color-text))]"
        >
          <span>
            {labels[key] ?? String(key)}: {formatValue(key, value)}
          </span>
          <button
            type="button"
            onClick={() => onRemove(key)}
            className="rounded p-0.5 hover:bg-[rgb(var(--color-border))]/50 focus:outline-none focus:ring-2 focus:ring-accent-400/50"
            aria-label={`Удалить фильтр ${labels[key] ?? String(key)}`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}
      <Button variant="ghost" size="sm" onClick={onClear} className="text-[rgb(var(--color-text-secondary))]">
        <X className="mr-1 h-4 w-4" />
        Сбросить все
      </Button>
    </div>
  );
}
