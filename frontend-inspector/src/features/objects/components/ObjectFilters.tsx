import { useState, useEffect, useRef } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Button, Input, Drawer } from '@/shared/ui';
import { useDebounce } from '@/shared/hooks';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { useObjectTypes } from '../hooks';
import type { ObjectFilters as Filters } from '../types';

interface ObjectFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

export function ObjectFilters({ filters, onFiltersChange }: ObjectFiltersProps) {
  const isMobile = useIsMobile();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(filters.search || '');
  const debouncedSearch = useDebounce(searchValue, 300);

  const { data: objectTypes } = useObjectTypes();
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  useEffect(() => {
    const normalizedDebounced = debouncedSearch || undefined;
    const currentFilters = filtersRef.current;
    const normalizedCurrent = currentFilters.search || undefined;
    if (normalizedDebounced !== normalizedCurrent) {
      onFiltersChange({ ...currentFilters, search: normalizedDebounced });
    }
  }, [debouncedSearch, onFiltersChange]);

  const handleFilterChange = (key: keyof Filters, value: unknown) => {
    onFiltersChange({ ...filters, [key]: value || undefined });
  };

  const clearFilters = () => {
    setSearchValue('');
    onFiltersChange({});
  };

  const hasActiveFilters =
    filters.object_type !== undefined ||
    filters.is_active !== undefined ||
    filters.warranty_end_date_from ||
    filters.warranty_end_date_to;

  const filterContent = (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Тип объекта
        </label>
        <select
          value={filters.object_type || ''}
          onChange={(e) =>
            handleFilterChange('object_type', e.target.value ? Number(e.target.value) : undefined)
          }
          className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
        >
          <option value="">Все типы</option>
          {objectTypes?.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Статус
        </label>
        <select
          value={filters.is_active === undefined ? '' : filters.is_active ? 'active' : 'archived'}
          onChange={(e) => {
            const value = e.target.value;
            handleFilterChange(
              'is_active',
              value === '' ? undefined : value === 'active'
            );
          }}
          className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
        >
          <option value="">Все</option>
          <option value="active">Активные</option>
          <option value="archived">В архиве</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Гарантия истекает с
        </label>
        <Input
          type="date"
          value={filters.warranty_end_date_from || ''}
          onChange={(e) => handleFilterChange('warranty_end_date_from', e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Гарантия истекает до
        </label>
        <Input
          type="date"
          value={filters.warranty_end_date_to || ''}
          onChange={(e) => handleFilterChange('warranty_end_date_to', e.target.value)}
        />
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" onClick={clearFilters} className="w-full">
          <X className="h-4 w-4 mr-2" />
          Сбросить фильтры
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
          <Input
            placeholder="Поиск по названию, коду, адресу..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-10"
          />
        </div>
        {isMobile && (
          <Button
            variant={hasActiveFilters ? 'primary' : 'secondary'}
            onClick={() => setIsDrawerOpen(true)}
          >
            <Filter className="h-4 w-4" />
          </Button>
        )}
      </div>

      {isMobile ? (
        <Drawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          title="Фильтры"
          position="right"
        >
          {filterContent}
        </Drawer>
      ) : (
        <div className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] p-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Тип объекта
              </label>
              <select
                value={filters.object_type || ''}
                onChange={(e) =>
                  handleFilterChange('object_type', e.target.value ? Number(e.target.value) : undefined)
                }
                className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="">Все типы</option>
                {objectTypes?.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Статус
              </label>
              <select
                value={filters.is_active === undefined ? '' : filters.is_active ? 'active' : 'archived'}
                onChange={(e) => {
                  const value = e.target.value;
                  handleFilterChange(
                    'is_active',
                    value === '' ? undefined : value === 'active'
                  );
                }}
                className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="">Все</option>
                <option value="active">Активные</option>
                <option value="archived">В архиве</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Гарантия с
              </label>
              <Input
                type="date"
                value={filters.warranty_end_date_from || ''}
                onChange={(e) => handleFilterChange('warranty_end_date_from', e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Гарантия до
              </label>
              <Input
                type="date"
                value={filters.warranty_end_date_to || ''}
                onChange={(e) => handleFilterChange('warranty_end_date_to', e.target.value)}
              />
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex justify-end">
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-2" />
                Сбросить фильтры
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
