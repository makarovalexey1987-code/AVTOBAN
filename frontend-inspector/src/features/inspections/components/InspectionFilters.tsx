import { useState, useCallback, useMemo } from 'react';
import { Filter, Search, X } from 'lucide-react';
import { Button, Input, Drawer, FilterChips } from '@/shared/ui';
import { useMediaQuery } from '@/shared/hooks';
import { useInspectionStatuses } from '../hooks';
import type { InspectionFilters as InspectionFiltersType } from '../types';

interface InspectionFiltersProps {
  filters: InspectionFiltersType;
  onChange: (filters: InspectionFiltersType) => void;
}

export function InspectionFilters({ filters, onChange }: InspectionFiltersProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width: 768px)');

  const { data: statuses } = useInspectionStatuses();

  const handleChange = useCallback(
    (key: keyof InspectionFiltersType, value: string | number | undefined) => {
      const next: InspectionFiltersType = {
        ...filters,
        [key]: value === '' ? undefined : value,
      };
      if (key === 'status') {
        const completedStatus = statuses?.find((s) => s.code === 'COMPLETED');
        const isCompletedSelected =
          value !== undefined && completedStatus && value === completedStatus.id;
        next.exclude_completed = isCompletedSelected ? false : true;
      }
      onChange(next);
    },
    [filters, onChange, statuses]
  );

  const handleReset = useCallback(() => {
    onChange({ exclude_completed: true });
  }, [onChange]);

  const activeFiltersCount = Object.entries(filters).filter(
    ([k, v]) => k !== 'exclude_completed' && v !== undefined && v !== ''
  ).length;

  const statusOptions = useMemo(
    () =>
      statuses?.map((s) => ({
        id: s.id,
        name: s.name,
        color: s.color,
      })) ?? [],
    [statuses]
  );

  const mobileFiltersContent = (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Поиск
        </label>
        <Input
          type="text"
          placeholder="Код, название..."
          value={filters.search || ''}
          onChange={(e) => handleChange('search', e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Статус
        </label>
        <select
          className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
          value={filters.status || ''}
          onChange={(e) =>
            handleChange('status', e.target.value ? Number(e.target.value) : undefined)
          }
        >
          <option value="">Все статусы</option>
          {statuses?.map((status) => (
            <option key={status.id} value={status.id}>
              {status.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Дата от
        </label>
        <Input
          type="date"
          value={filters.planned_date_from || ''}
          onChange={(e) => handleChange('planned_date_from', e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Дата до
        </label>
        <Input
          type="date"
          value={filters.planned_date_to || ''}
          onChange={(e) => handleChange('planned_date_to', e.target.value)}
        />
      </div>

      {activeFiltersCount > 0 && (
        <Button variant="secondary" onClick={handleReset} className="w-full">
          <X className="mr-2 h-4 w-4" />
          Сбросить фильтры
        </Button>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <>
        <Button variant="secondary" onClick={() => setIsDrawerOpen(true)} className="relative">
          <Filter className="mr-2 h-4 w-4" />
          Фильтры
          {activeFiltersCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-xs text-white">
              {activeFiltersCount}
            </span>
          )}
        </Button>

        <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title="Фильтры">
          {mobileFiltersContent}
        </Drawer>
      </>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start gap-4 lg:gap-6">
        <FilterChips
          label="Статус"
          options={statusOptions}
          value={filters.status}
          onChange={(value) => handleChange('status', value as number | undefined)}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="relative w-full lg:max-w-xs lg:flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
          <Input
            type="text"
            placeholder="Поиск по коду, названию..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="w-full lg:w-auto">
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Дата от
          </label>
          <Input
            type="date"
            value={filters.planned_date_from || ''}
            onChange={(e) => handleChange('planned_date_from', e.target.value)}
          />
        </div>
        <div className="w-full lg:w-auto">
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Дата до
          </label>
          <Input
            type="date"
            value={filters.planned_date_to || ''}
            onChange={(e) => handleChange('planned_date_to', e.target.value)}
          />
        </div>

        {activeFiltersCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-[rgb(var(--color-text-secondary))]"
          >
            <X className="mr-1 h-4 w-4" />
            Сбросить все
          </Button>
        )}
      </div>
    </div>
  );
}
