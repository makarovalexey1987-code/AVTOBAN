import { Search, X } from 'lucide-react';
import { Button, Chips, Input } from '@/shared/ui';
import type { ParticipationStatus } from '@/shared/types/inspection';

const STATUS_OPTIONS: Array<{ id: ParticipationStatus | 'all'; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'pending', label: 'Ожидают подтверждения' },
  { id: 'confirmed', label: 'Подтверждено' },
  { id: 'declined', label: 'Отклонено' },
  { id: 'no_response', label: 'Нет ответа' },
];

interface InspectionFiltersProps {
  search: string;
  status: ParticipationStatus | 'all';
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ParticipationStatus | 'all') => void;
  onReset: () => void;
}

export function InspectionFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onReset,
}: InspectionFiltersProps) {
  const hasFilters = Boolean(search || status !== 'all');

  return (
    <div className="space-y-3">
      <Chips
        options={STATUS_OPTIONS.map((option) => ({ id: option.id, label: option.label }))}
        selected={status}
        onChange={(value) =>
          onStatusChange((value as ParticipationStatus | 'all') || 'all')
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск по объекту, адресу, инспектору..."
            className="pl-9"
          />
        </div>

        {hasFilters && (
          <Button variant="secondary" size="sm" onClick={onReset} className="shrink-0">
            <X className="mr-1 h-4 w-4" />
            Сбросить
          </Button>
        )}
      </div>
    </div>
  );
}
