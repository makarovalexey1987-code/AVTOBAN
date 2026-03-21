import { Search, X } from 'lucide-react';
import { Button, Chips, Input } from '@/shared/ui';
import type { DefectStatus } from '@/shared/types/defect';

const STATUS_OPTIONS: Array<{ id: DefectStatus | 'all' | 'overdue'; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'new', label: 'Новые' },
  { id: 'assigned', label: 'Требуют реакции' },
  { id: 'in_progress', label: 'В работе' },
  { id: 'under_review', label: 'На проверке' },
  { id: 'disputed', label: 'В споре' },
  { id: 'overdue', label: 'Просроченные' },
];

interface DefectFiltersProps {
  search: string;
  status: DefectStatus | 'all' | 'overdue';
  overdueOnly: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: DefectStatus | 'all' | 'overdue') => void;
  onOverdueChange: (value: boolean) => void;
  onReset: () => void;
}

export function DefectFilters({
  search,
  status,
  overdueOnly,
  onSearchChange,
  onStatusChange,
  onOverdueChange,
  onReset,
}: DefectFiltersProps) {
  const hasFilters = Boolean(search || overdueOnly || status !== 'all');

  return (
    <div className="space-y-3">
      <Chips
        options={STATUS_OPTIONS.map((option) => ({ id: option.id, label: option.label }))}
        selected={status}
        onChange={(value) => onStatusChange((value as DefectStatus | 'all' | 'overdue') || 'all')}
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск по коду, названию, объекту..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
            <input
              type="checkbox"
              checked={overdueOnly}
              onChange={(e) => onOverdueChange(e.target.checked)}
              className="h-4 w-4 rounded border-[rgb(var(--color-border))]"
            />
            Только просроченные
          </label>

          {hasFilters && (
            <Button variant="secondary" size="sm" onClick={onReset}>
              <X className="mr-1 h-4 w-4" />
              Сбросить
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
