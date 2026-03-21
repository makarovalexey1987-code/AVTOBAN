import { useCallback, useMemo } from 'react';
import { Calendar, RotateCcw } from 'lucide-react';
import { Input, Button } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useObjects } from '@/features/objects/hooks/useObjects';
import { useContractors } from '@/features/objects/hooks';
import { useCategories, useCriticalities } from '@/features/defects/hooks';
import type { AnalyticsFilters as AnalyticsFiltersType, AnalyticsPeriod } from '../types';

interface AnalyticsFiltersProps {
  filters: AnalyticsFiltersType;
  onFilterChange: <K extends keyof AnalyticsFiltersType>(key: K, value: AnalyticsFiltersType[K]) => void;
  onPeriodChange: (period: AnalyticsPeriod) => void;
  onReset: () => void;
}

const PERIODS: { value: AnalyticsPeriod; label: string }[] = [
  { value: 'day', label: 'По дням' },
  { value: 'week', label: 'По неделям' },
  { value: 'month', label: 'По месяцам' },
];

type DatePreset = 'today' | 'week' | 'month' | 'quarter' | 'year';

const DATE_PRESETS: { id: DatePreset; label: string }[] = [
  { id: 'today', label: 'Сегодня' },
  { id: 'week', label: 'Неделя' },
  { id: 'month', label: 'Месяц' },
  { id: 'quarter', label: 'Квартал' },
  { id: 'year', label: 'Год' },
];

function getPresetDates(preset: DatePreset): { from: string; to: string } {
  const today = new Date();
  const to = today.toISOString().split('T')[0];
  let from: Date;

  switch (preset) {
    case 'today':
      from = today;
      break;
    case 'week':
      from = new Date(today);
      from.setDate(today.getDate() - 7);
      break;
    case 'month':
      from = new Date(today);
      from.setMonth(today.getMonth() - 1);
      break;
    case 'quarter':
      from = new Date(today);
      from.setMonth(today.getMonth() - 3);
      break;
    case 'year':
      from = new Date(today);
      from.setFullYear(today.getFullYear() - 1);
      break;
  }

  return {
    from: from.toISOString().split('T')[0],
    to,
  };
}

function detectActivePreset(dateFrom?: string, dateTo?: string): DatePreset | null {
  if (!dateFrom || !dateTo) return null;
  
  for (const preset of DATE_PRESETS) {
    const { from, to } = getPresetDates(preset.id);
    if (dateFrom === from && dateTo === to) {
      return preset.id;
    }
  }
  return null;
}

export function AnalyticsFilters({
  filters,
  onFilterChange,
  onPeriodChange,
  onReset,
}: AnalyticsFiltersProps) {
  const { data: objects } = useObjects({}, 1, 500);
  const { data: contractors } = useContractors();
  const { data: categories } = useCategories();
  const { data: criticalities } = useCriticalities();

  const objectOptions = useMemo(
    () => objects?.items?.map((obj) => ({ id: obj.id, name: obj.name })) ?? [],
    [objects]
  );
  const contractorOptions = useMemo(
    () => contractors?.map((c) => ({ id: c.id, name: c.name })) ?? [],
    [contractors]
  );
  const categoryOptions = useMemo(
    () => categories?.map((c) => ({ id: c.id, name: c.name })) ?? [],
    [categories]
  );
  const criticalityOptions = useMemo(
    () => criticalities?.map((c) => ({ id: c.id, name: c.name })) ?? [],
    [criticalities]
  );

  const activePreset = useMemo(
    () => detectActivePreset(filters.date_from, filters.date_to),
    [filters.date_from, filters.date_to]
  );

  const handlePresetClick = useCallback(
    (preset: DatePreset) => {
      const { from, to } = getPresetDates(preset);
      onFilterChange('date_from', from);
      onFilterChange('date_to', to);
    },
    [onFilterChange]
  );

  return (
    <div className="rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/65 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] p-1">
          {PERIODS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => onPeriodChange(value)}
              className={cn(
                'px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200',
                filters.period === value
                  ? 'bg-[rgb(var(--color-accent))] text-white shadow-sm'
                  : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="h-6 w-px bg-[rgb(var(--color-border))]" />

        <div className="flex flex-wrap items-center gap-1.5">
          {DATE_PRESETS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => handlePresetClick(id)}
              className={cn(
                'inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200',
                activePreset === id
                  ? 'border-[rgb(var(--color-accent))] bg-[rgb(var(--color-accent))]/10 text-[rgb(var(--color-accent))]'
                  : 'border-[rgb(var(--color-border))] text-[rgb(var(--color-text-secondary))] hover:border-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="h-6 w-px bg-[rgb(var(--color-border))]" />

        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
          <Input
            type="date"
            value={filters.date_from || ''}
            onChange={(e) => onFilterChange('date_from', e.target.value)}
            className="w-36 text-sm"
          />
          <span className="text-[rgb(var(--color-text-secondary))]">-</span>
          <Input
            type="date"
            value={filters.date_to || ''}
            onChange={(e) => onFilterChange('date_to', e.target.value)}
            className="w-36 text-sm"
          />
        </div>

        <div className="h-6 w-px bg-[rgb(var(--color-border))]" />

        <select
          value={filters.object_id || ''}
          onChange={(e) => onFilterChange('object_id', e.target.value ? Number(e.target.value) : undefined)}
          className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-1.5 text-sm text-[rgb(var(--color-text))] focus:border-[rgb(var(--color-accent))] focus:outline-none focus:ring-1 focus:ring-[rgb(var(--color-accent))]"
        >
          <option value="">Все объекты</option>
          {objectOptions.map((obj) => (
            <option key={obj.id} value={obj.id}>
              {obj.name}
            </option>
          ))}
        </select>

        <select
          value={filters.contractor_id || ''}
          onChange={(e) => onFilterChange('contractor_id', e.target.value ? Number(e.target.value) : undefined)}
          className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-1.5 text-sm text-[rgb(var(--color-text))] focus:border-[rgb(var(--color-accent))] focus:outline-none focus:ring-1 focus:ring-[rgb(var(--color-accent))]"
        >
          <option value="">Все подрядчики</option>
          {contractorOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={filters.category_id || ''}
          onChange={(e) => onFilterChange('category_id', e.target.value ? Number(e.target.value) : undefined)}
          className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-1.5 text-sm text-[rgb(var(--color-text))] focus:border-[rgb(var(--color-accent))] focus:outline-none focus:ring-1 focus:ring-[rgb(var(--color-accent))]"
        >
          <option value="">Все категории</option>
          {categoryOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={filters.criticality_id || ''}
          onChange={(e) => onFilterChange('criticality_id', e.target.value ? Number(e.target.value) : undefined)}
          className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-1.5 text-sm text-[rgb(var(--color-text))] focus:border-[rgb(var(--color-accent))] focus:outline-none focus:ring-1 focus:ring-[rgb(var(--color-accent))]"
        >
          <option value="">Критичность</option>
          {criticalityOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <Button variant="secondary" size="sm" onClick={onReset} className="ml-auto">
          <RotateCcw className="mr-1.5 h-4 w-4" />
          Сбросить
        </Button>
      </div>
    </div>
  );
}
