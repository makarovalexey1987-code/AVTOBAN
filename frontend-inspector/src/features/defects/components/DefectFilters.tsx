import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { Filter, Search, X, Building2, CircleDot, Shield, User, Calendar } from 'lucide-react';
import {
  Button,
  Input,
  Drawer,
  CompactSelect,
  CompactSort,
  FilterChips,
} from '@/shared/ui';
import { useMediaQuery, useDebounce } from '@/shared/hooks';
import { useCategories, useCriticalities, useStatuses } from '../hooks';
import { useObjects } from '@/features/objects/hooks/useObjects';
import { useContractors } from '@/features/objects/hooks';
import type { DefectFilters as DefectFiltersType } from '../types';

const ORDERING_OPTIONS = [
  { value: '', label: 'По умолчанию' },
  { value: '-response_deadline', label: 'Сначала просроченные / по сроку' },
  { value: '-created_at', label: 'Сначала новые' },
  { value: 'created_at', label: 'Сначала старые' },
] as const;

const STATUS_TABS = [
  { id: 'all', name: 'Все' },
  { id: 'draft', name: 'Черновики' },
  { id: 'registered', name: 'К назначению' },
  { id: 'assigned', name: 'Ожидают реакции' },
  { id: 'in_progress', name: 'В работе' },
  { id: 'on_review', name: 'На проверке' },
  { id: 'in_dispute', name: 'В споре' },
  { id: 'closed', name: 'Завершённые' },
  { id: 'rejected', name: 'Отклонённые' },
  { id: 'overdue', name: 'Просроченные' },
] as const;

interface DefectFiltersProps {
  filters: DefectFiltersType;
  onChange: (filters: DefectFiltersType) => void;
  totalCount?: number;
}

export function DefectFilters({ filters, onChange, totalCount }: DefectFiltersProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(filters.search || '');
  const debouncedSearch = useDebounce(searchValue, 400);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const isMobile = useMediaQuery('(max-width: 768px)');

  const { data: categories } = useCategories();
  const { data: criticalities } = useCriticalities();
  const { data: statuses } = useStatuses();
  const { data: objects } = useObjects({}, 1, 100);
  const { data: contractors } = useContractors();

  useEffect(() => {
    const normalizedDebounced = debouncedSearch?.trim() || undefined;
    const currentFilters = filtersRef.current;
    const normalizedCurrent = currentFilters.search || undefined;
    if (normalizedDebounced !== normalizedCurrent) {
      onChange({ ...currentFilters, search: normalizedDebounced });
    }
  }, [debouncedSearch, onChange]);

  useEffect(() => {
    setSearchValue(filters.search || '');
  }, [filters.search]);

  const handleChange = useCallback(
    (
      key: keyof DefectFiltersType,
      value: string | number | boolean | DefectFiltersType['deadline_status'] | undefined
    ) => {
      onChange({
        ...filters,
        [key]: value === '' ? undefined : value,
      });
    },
    [filters, onChange]
  );

  const handleReset = useCallback(() => {
    onChange({ exclude_completed: true });
  }, [onChange]);

  const activeFiltersCount = Object.entries(filters).filter(
    ([k, v]) =>
      !['ordering', 'status_code', 'exclude_completed'].includes(k) && v !== undefined && v !== ''
  ).length;

  const criticalityOptions = useMemo(
    () =>
      criticalities?.map((c) => ({
        id: c.id,
        name: c.name,
        color: c.color,
      })) ?? [],
    [criticalities]
  );

  const objectOptions = useMemo(
    () =>
      objects?.items?.map((object) => ({
        id: String(object.id),
        name: object.name,
      })) ?? [],
    [objects]
  );

  const contractorOptions = useMemo(
    () =>
      contractors?.map((contractor) => ({
        id: contractor.id,
        name: contractor.name,
      })) ?? [],
    [contractors]
  );

  const statusTabValue = useMemo(() => {
    if (filters.is_overdue) return 'overdue';
    return filters.status_code ?? 'all';
  }, [filters.is_overdue, filters.status_code]);

  const statusTabOptions = useMemo(
    () =>
      STATUS_TABS.filter((tab) => {
        if (tab.id === 'all') return false; // FilterChips сам добавит «Все»
        if (tab.id === 'overdue') return true;
        return statuses?.some((status) => status.code.toLowerCase() === tab.id);
      }).map((tab) => ({
        id: tab.id,
        name: tab.name,
      })),
    [statuses]
  );

  const mobileFiltersContent = (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Поиск
        </label>
        <div className="relative">
          <Input
            type="text"
            placeholder="Код, название, описание..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className={searchValue ? 'pr-9' : ''}
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => {
                setSearchValue('');
                handleChange('search', undefined);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-border))]/50 hover:text-[rgb(var(--color-text))]"
              aria-label="Очистить поиск"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {totalCount !== undefined && (
          <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">Найдено: {totalCount}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Объект
        </label>
        <select
          className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
          value={filters.object || ''}
          onChange={(e) => handleChange('object', e.target.value || undefined)}
        >
          <option value="">Все объекты</option>
          {objectOptions.map((object) => (
            <option key={object.id} value={object.id}>
              {object.name}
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
          value={filters.detected_at_from || ''}
          onChange={(e) => handleChange('detected_at_from', e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Дата до
        </label>
        <Input
          type="date"
          value={filters.detected_at_to || ''}
          onChange={(e) => handleChange('detected_at_to', e.target.value)}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="is_overdue_mobile"
          checked={filters.is_overdue || false}
          onChange={(e) => handleChange('is_overdue', e.target.checked || undefined)}
          className="h-4 w-4 rounded border-[rgb(var(--color-border))]"
        />
        <label htmlFor="is_overdue_mobile" className="text-sm font-medium text-[rgb(var(--color-text))]">
          Только просроченные
        </label>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          Сортировка
        </label>
        <select
          className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
          value={filters.ordering || ''}
          onChange={(e) => handleChange('ordering', e.target.value || undefined)}
        >
          {ORDERING_OPTIONS.map((opt) => (
            <option key={opt.value || 'default'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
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
      <FilterChips
        label="Статус"
        options={statusTabOptions}
        value={statusTabValue}
        onChange={(value) => {
          if (!value || value === 'all') {
            onChange({
              ...filters,
              status: undefined,
              status_code: undefined,
              is_overdue: undefined,
              exclude_completed: true,
            });
            return;
          }

          if (value === 'overdue') {
            onChange({
              ...filters,
              status: undefined,
              status_code: undefined,
              is_overdue: true,
              ordering: '-response_deadline',
              exclude_completed: true,
            });
            return;
          }

          const isClosed = value === 'closed';
          onChange({
            ...filters,
            status: undefined,
            status_code: String(value),
            is_overdue: undefined,
            exclude_completed: isClosed ? false : true,
          });
        }}
      />

      <div className="space-y-1">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
            <Input
              type="text"
              placeholder="Поиск по коду, названию..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className={`pl-9 ${searchValue ? 'pr-9' : ''}`}
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => {
                  setSearchValue('');
                  handleChange('search', undefined);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-border))]/50 hover:text-[rgb(var(--color-text))] focus:outline-none focus:ring-2 focus:ring-accent-400/50"
                aria-label="Очистить поиск"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <CompactSelect
              options={criticalityOptions}
              value={filters.criticality}
              onChange={(value) => handleChange('criticality', value as string | undefined)}
              icon={<CircleDot className="h-4 w-4" />}
              placeholder="Критичность"
            />
            <CompactSort
              value={filters.ordering || ''}
              options={ORDERING_OPTIONS}
              onChange={(v) => handleChange('ordering', v || undefined)}
            />
          </div>
        </div>
        {totalCount !== undefined && (
          <span className="block text-xs text-[rgb(var(--color-text-secondary))]">
            Найдено: {totalCount}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <CompactSelect
          label="Объект"
          options={objectOptions}
          value={filters.object}
          onChange={(value) => handleChange('object', value as string | undefined)}
          icon={<Building2 className="h-4 w-4" />}
          placeholder="Все объекты"
        />
        <CompactSelect
          label="Подрядчик"
          options={contractorOptions}
          value={filters.assigned_contractor}
          onChange={(value) => handleChange('assigned_contractor', value as number | undefined)}
          icon={<User className="h-4 w-4" />}
          placeholder="Все подрядчики"
        />
        <CompactSelect
          label="Категория"
          options={categories?.map((cat) => ({ id: cat.id, name: cat.name })) ?? []}
          value={filters.category}
          onChange={(value) => handleChange('category', value as string | undefined)}
          icon={<CircleDot className="h-4 w-4" />}
          placeholder="Все категории"
        />
        <CompactSelect
          label="Контур"
          options={[
            { id: 'STANDARD', name: 'Стандартный' },
            { id: 'WARRANTY', name: 'Гарантийный' },
          ]}
          value={filters.process_type}
          onChange={(value) => handleChange('process_type', value as 'STANDARD' | 'WARRANTY' | undefined)}
          icon={<Shield className="h-4 w-4" />}
          placeholder="Любой контур"
        />
        <CompactSelect
          label="Статус срока"
          options={[
            { id: 'on_time', name: 'В срок' },
            { id: 'due_soon', name: 'Скоро срок' },
            { id: 'overdue', name: 'Просрочено' },
          ]}
          value={filters.deadline_status}
          onChange={(value) =>
            handleChange(
              'deadline_status',
              value as DefectFiltersType['deadline_status'] | undefined
            )
          }
          icon={<Calendar className="h-4 w-4" />}
          placeholder="Любой статус срока"
        />

        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <X className="mr-1 h-4 w-4" />
            Сбросить все
          </Button>
        )}
      </div>
    </div>
  );
}
