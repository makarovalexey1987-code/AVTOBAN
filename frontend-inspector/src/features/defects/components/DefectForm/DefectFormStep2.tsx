import { useState, useMemo } from 'react';
import { Check, Search, ChevronDown } from 'lucide-react';
import { Button, Input, Spinner } from '@/shared/ui';
import { useCategories, useCriticalities } from '../../hooks';
import type { DefectCategory, DefectCriticality } from '../../types';

const INITIAL_CATEGORY_LIMIT = 12;
const CATEGORY_LIMIT_STEP = 12;

interface DefectFormStep2Props {
  categoryId: string | undefined;
  criticalityId: string | undefined;
  onCategoryChange: (categoryId: string) => void;
  onCriticalityChange: (criticalityId: string) => void;
}

const SELECTED_CARD_CLASS =
  'border-2 border-primary-500 bg-primary-100 dark:bg-primary-900/40 shadow-sm ring-2 ring-primary-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';
const UNSELECTED_CARD_CLASS =
  'border border-[rgb(var(--color-border))] hover:border-primary-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

function CategoryItem({
  category,
  isSelected,
  onClick,
}: {
  category: DefectCategory;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`${category.name} (${category.code})${isSelected ? ', выбрано' : ''}`}
      className={`w-full rounded-lg p-3 text-left transition-colors ${isSelected ? SELECTED_CARD_CLASS : UNSELECTED_CARD_CLASS}`}
    >
      <p className="font-medium text-[rgb(var(--color-text))]">{category.name}</p>
      <p className="text-xs text-[rgb(var(--color-text-secondary))]">{category.code}</p>
    </button>
  );
}

function CriticalityItem({
  criticality,
  isSelected,
  onClick,
}: {
  criticality: DefectCriticality;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`${criticality.name}${isSelected ? ', выбрано' : ''}`}
      className={`relative w-full rounded-lg p-3 text-left transition-colors ${isSelected ? SELECTED_CARD_CLASS : UNSELECTED_CARD_CLASS}`}
    >
      {isSelected && (
        <span className="absolute right-2 top-2 flex items-center gap-1 rounded bg-primary-500 px-2 py-0.5 text-xs font-medium text-white">
          <Check className="h-3 w-3" aria-hidden />
          Выбрано
        </span>
      )}
      <div className="flex items-center gap-3 pr-16">
        <div
          className="h-4 w-4 shrink-0 rounded-full"
          style={{ backgroundColor: criticality.color }}
        />
        <div>
          <p className="font-medium text-[rgb(var(--color-text))]">{criticality.name}</p>
          <p className="text-xs text-[rgb(var(--color-text-secondary))]">
            Реакция: {criticality.response_days} дн., устранение:{' '}
            {criticality.resolution_days} дн.
          </p>
        </div>
      </div>
    </button>
  );
}

function filterCategories(categories: DefectCategory[], query: string): DefectCategory[] {
  if (!query.trim()) return categories;
  const q = query.trim().toLowerCase();
  return categories.filter(
    (c) =>
      c.name.toLowerCase().includes(q) || (c.code && c.code.toLowerCase().includes(q))
  );
}

export function DefectFormStep2({
  categoryId,
  criticalityId,
  onCategoryChange,
  onCriticalityChange,
}: DefectFormStep2Props) {
  const [categorySearch, setCategorySearch] = useState('');
  const [visibleCategoryCount, setVisibleCategoryCount] = useState(INITIAL_CATEGORY_LIMIT);

  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { data: criticalities, isLoading: criticalitiesLoading } = useCriticalities();

  if (categoriesLoading || criticalitiesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  const selectedCategory = categories?.find((c) => c.id === categoryId);
  const selectedCriticality = criticalities?.find((c) => c.id === criticalityId);

  const filteredCategories = useMemo(
    () => filterCategories(categories ?? [], categorySearch),
    [categories, categorySearch]
  );

  const visibleCategories = filteredCategories.slice(0, visibleCategoryCount);
  const hasMoreCategories = filteredCategories.length > visibleCategoryCount;
  const remainingCount = filteredCategories.length - visibleCategoryCount;

  return (
    <div className="space-y-6">
      <div className="space-y-6 xl:grid xl:grid-cols-2 xl:gap-8 xl:space-y-0">
        <div>
          <h3 className="mb-1 text-lg font-semibold text-[rgb(var(--color-text))]">
            Категория дефекта
          </h3>
          <p className="mb-3 text-sm text-[rgb(var(--color-text-secondary))]">
            Выберите 1 категорию
          </p>
          <div className="relative mb-4">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]"
              aria-hidden
            />
            <Input
              type="search"
              placeholder="Поиск по названию или коду..."
              value={categorySearch}
              onChange={(e) => {
                setCategorySearch(e.target.value);
                setVisibleCategoryCount(INITIAL_CATEGORY_LIMIT);
              }}
              className="pl-9"
              aria-label="Поиск категории"
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">
            {visibleCategories.map((category) => (
              <CategoryItem
                key={category.id}
                category={category}
                isSelected={categoryId === category.id}
                onClick={() => onCategoryChange(category.id)}
              />
            ))}
          </div>
          {filteredCategories.length === 0 && (
            <p className="mt-2 text-sm text-[rgb(var(--color-text-secondary))]">
              Ничего не найдено. Измените запрос поиска.
            </p>
          )}
          {hasMoreCategories && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() =>
                setVisibleCategoryCount((n) =>
                  Math.min(n + CATEGORY_LIMIT_STEP, filteredCategories.length)
                )
              }
            >
              <ChevronDown className="mr-1.5 h-4 w-4" />
              Показать ещё ({remainingCount})
            </Button>
          )}
        </div>

        <div>
          <h3 className="mb-1 text-lg font-semibold text-[rgb(var(--color-text))]">
            Критичность
          </h3>
          <p className="mb-4 text-sm text-[rgb(var(--color-text-secondary))]">
            Выберите 1 критичность
          </p>
          <div className="grid grid-cols-1 gap-2 2xl:grid-cols-2">
            {criticalities?.map((criticality) => (
              <CriticalityItem
                key={criticality.id}
                criticality={criticality}
                isSelected={criticalityId === criticality.id}
                onClick={() => onCriticalityChange(criticality.id)}
              />
            ))}
          </div>
        </div>
      </div>

      <div
        className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))] px-4 py-3"
        role="status"
        aria-live="polite"
      >
        <p className="text-sm font-medium text-[rgb(var(--color-text))]">
          Текущий выбор:
        </p>
        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
          Категория:{' '}
          <span className="font-medium text-[rgb(var(--color-text))]">
            {selectedCategory?.name ?? 'не выбрана'}
          </span>
        </p>
        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
          Критичность:{' '}
          <span className="font-medium text-[rgb(var(--color-text))]">
            {selectedCriticality?.name ?? 'не выбрана'}
          </span>
        </p>
      </div>
    </div>
  );
}
