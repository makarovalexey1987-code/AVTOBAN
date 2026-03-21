import { useState, useEffect } from 'react';
import { Input, Button } from '@/shared/ui';
import type { ReportFilters as ReportFiltersType } from '../types';

interface ReportFiltersProps {
  filters: ReportFiltersType;
  onChange: (filters: ReportFiltersType) => void;
  showContractor?: boolean;
  showObject?: boolean;
  showCriticality?: boolean;
}

export function ReportFilters({
  filters,
  onChange,
  showContractor = true,
  showObject = true,
  showCriticality = true,
}: ReportFiltersProps) {
  const [localFilters, setLocalFilters] = useState<ReportFiltersType>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleChange = (key: keyof ReportFiltersType, value: string | number | undefined) => {
    const newFilters = { ...localFilters, [key]: value || undefined };
    setLocalFilters(newFilters);
  };

  const handleApply = () => {
    onChange(localFilters);
  };

  const handleReset = () => {
    const emptyFilters: ReportFiltersType = {};
    setLocalFilters(emptyFilters);
    onChange(emptyFilters);
  };

  return (
    <div className="space-y-4 p-4 bg-[rgb(var(--color-surface))]/50 rounded-lg border border-[rgb(var(--color-border))]">
      <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100">
        Фильтры отчета
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1">
            Дата с
          </label>
          <Input
            type="date"
            value={localFilters.date_from || ''}
            onChange={(e) => handleChange('date_from', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1">
            Дата по
          </label>
          <Input
            type="date"
            value={localFilters.date_to || ''}
            onChange={(e) => handleChange('date_to', e.target.value)}
          />
        </div>

        {showObject && (
          <div>
            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1">
              Объект
            </label>
            <Input
              type="number"
              placeholder="ID объекта"
              value={localFilters.object_id || ''}
              onChange={(e) => handleChange('object_id', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
        )}

        {showContractor && (
          <div>
            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1">
              Подрядчик
            </label>
            <Input
              type="number"
              placeholder="ID подрядчика"
              value={localFilters.contractor_id || ''}
              onChange={(e) => handleChange('contractor_id', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
        )}

        {showCriticality && (
          <div>
            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1">
              Критичность
            </label>
            <select
              className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-md bg-[rgb(var(--color-surface))]/70 text-secondary-900 dark:text-secondary-100"
              value={localFilters.criticality || ''}
              onChange={(e) => handleChange('criticality', e.target.value ? Number(e.target.value) : undefined)}
            >
              <option value="">Все</option>
              <option value="1">Критическая</option>
              <option value="2">Высокая</option>
              <option value="3">Средняя</option>
              <option value="4">Низкая</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1">
            Статус
          </label>
          <select
            className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-md bg-[rgb(var(--color-surface))]/70 text-secondary-900 dark:text-secondary-100"
            value={localFilters.status || ''}
            onChange={(e) => handleChange('status', e.target.value || undefined)}
          >
            <option value="">Все</option>
            <option value="NEW">Новый</option>
            <option value="IN_PROGRESS">В работе</option>
            <option value="RESOLVED">Устранен</option>
            <option value="CLOSED">Закрыт</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-[rgb(var(--color-border))]">
        <Button variant="secondary" onClick={handleReset}>
          Сбросить
        </Button>
        <Button onClick={handleApply}>
          Применить
        </Button>
      </div>
    </div>
  );
}
