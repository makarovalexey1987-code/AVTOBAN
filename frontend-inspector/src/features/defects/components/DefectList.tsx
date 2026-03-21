import { useEffect, useRef, useCallback, useState } from 'react';
import { AlertTriangle, ChevronDown, Clock, Plus } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Button,
  LegendAccordion,
  Spinner,
  ViewToggle,
  type LegendItem,
  type ViewMode,
} from '@/shared/ui';
import { useDefects, useStatuses, useChangeStatus } from '../hooks';
import type { DefectFilters as DefectFiltersType } from '../types';
import { DefectCard } from './DefectCard';
import { DefectFilters } from './DefectFilters';
import { DefectTableHeader } from './DefectTableHeader';
import { DefectRowActions } from './DefectRowActions';
import { useUIStore } from '@/app/store/uiStore';

const ORDERING_BY_DEADLINE = '-response_deadline';
const ORDERING_NEWEST = '-created_at';

const DEFECT_LEGEND_ITEMS: LegendItem[] = [
  {
    id: 'overdue',
    kind: 'row',
    label: 'Просрочен',
    description: 'Срок устранения истёк',
    accentClassName: 'border-l-danger-500',
  },
  {
    id: 'urgent',
    kind: 'icon',
    label: 'Срок до 3 дней',
    description: 'Требует повышенного внимания',
    icon: <AlertTriangle className="h-4 w-4" />,
    accentClassName: 'text-warning-600',
    iconContainerClassName: 'bg-warning-100 dark:bg-warning-900/30',
  },
  {
    id: 'normal',
    kind: 'icon',
    label: 'Обычный срок',
    description: 'До срока более 3 дней',
    icon: <Clock className="h-4 w-4" />,
    accentClassName: 'text-[rgb(var(--color-text-secondary))]',
  },
];

function filtersFromQueryFilter(
  filter: string,
  statuses: { id: string; code: string }[] | undefined
): Partial<DefectFiltersType> {
  switch (filter) {
    case 'overdue':
      return {
        is_overdue: true,
        ordering: ORDERING_BY_DEADLINE,
      };
    case 'awaiting-response': {
      const assigned = statuses?.find((s) => s.code === 'ASSIGNED');
      return assigned
        ? { status: assigned.id, ordering: ORDERING_NEWEST }
        : { status_code: 'assigned', ordering: ORDERING_NEWEST };
    }
    case 'on-review': {
      const onReview = statuses?.find((s) => s.code === 'ON_REVIEW');
      return onReview
        ? { status: onReview.id, ordering: ORDERING_NEWEST }
        : { status_code: 'on_review', ordering: ORDERING_NEWEST };
    }
    default:
      return {};
  }
}

export function DefectList() {
  const [searchParams] = useSearchParams();
  const filterParam = searchParams.get('filter') ?? '';
  const { data: statuses } = useStatuses();
  const initialAppliedRef = useRef<string | null>(null);
  const addToast = useUIStore((s) => s.addToast);
  const changeStatusMutation = useChangeStatus();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [massStatusId, setMassStatusId] = useState<string>('');

  const toggleSelect = useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const handleMassChangeStatus = useCallback(async () => {
    if (!massStatusId || selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    let successCount = 0;
    let failCount = 0;
    for (const id of ids) {
      try {
        await changeStatusMutation.mutateAsync({ id, statusId: massStatusId });
        successCount++;
      } catch {
        failCount++;
      }
    }
    setSelectedIds(new Set());
    setMassStatusId('');
    if (failCount === 0) {
      addToast({
        type: 'success',
        title: 'Статус обновлён',
        message: `Успешно обновлено дефектов: ${successCount}`,
      });
    } else if (successCount > 0) {
      addToast({
        type: 'warning',
        title: 'Частичное обновление',
        message: `Обновлено: ${successCount}, ошибок: ${failCount}`,
      });
    } else {
      addToast({
        type: 'error',
        title: 'Ошибка',
        message: `Не удалось обновить статус (${failCount} дефектов)`,
      });
    }
  }, [massStatusId, selectedIds, changeStatusMutation, addToast]);

  const [filters, setFilters] = useState<DefectFiltersType>(() => {
    const base = filterParam ? filtersFromQueryFilter(filterParam, undefined) : {};
    return { exclude_completed: true, ...base };
  });
  const [viewMode, setViewMode] = useState<ViewMode>('detailed');
  const [filtersExpanded, setFiltersExpanded] = useState(true);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterParam) {
      initialAppliedRef.current = null;
      return;
    }
    if (initialAppliedRef.current === filterParam) return;
    const next = filtersFromQueryFilter(filterParam, statuses);
    if (Object.keys(next).length > 0) {
      setFilters((prev) => {
        const rest = { ...prev };
        delete rest.status_code;
        return { ...rest, ...next };
      });
      initialAppliedRef.current = filterParam;
    }
  }, [filterParam, statuses]);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
    error,
  } = useDefects(filters);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleOrderingChange = useCallback((field: string) => {
    setFilters((prev) => {
      const nextOrdering = prev.ordering === field ? `-${field}` : field;
      if (prev.ordering === `-${field}`) {
        return { ...prev, ordering: undefined };
      }
      return { ...prev, ordering: nextOrdering };
    });
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          handleLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [handleLoadMore]);

  const defects = data?.pages.flatMap((page) => page.results) ?? [];
  const totalCount = data?.pages?.[0]?.count;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">Дефекты</h1>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
          <ViewToggle value={viewMode} onChange={setViewMode} />
          <Link to="/defects/new">
            <Button className="whitespace-nowrap">
              <Plus className="mr-2 h-4 w-4" />
              Создать дефект
            </Button>
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/50">
        <button
          type="button"
          onClick={() => setFiltersExpanded(!filtersExpanded)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <span className="text-sm font-medium text-[rgb(var(--color-text))]">Фильтры</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-[rgb(var(--color-text-secondary))] transition-transform duration-200',
              filtersExpanded && 'rotate-180'
            )}
          />
        </button>
        {filtersExpanded && (
          <div className="border-t border-[rgb(var(--color-border))] p-4">
            <DefectFilters filters={filters} onChange={setFilters} totalCount={totalCount} />
          </div>
        )}
      </div>

      <LegendAccordion items={DEFECT_LEGEND_ITEMS} />

      {selectedIds.size >= 1 && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/50 p-4">
          <span className="text-sm font-medium text-[rgb(var(--color-text))]">
            Выбрано: {selectedIds.size}
          </span>
          <div className="flex items-center gap-2">
            <label htmlFor="mass-status" className="text-sm text-[rgb(var(--color-text-secondary))]">
              Сменить статус:
            </label>
            <select
              id="mass-status"
              value={massStatusId}
              onChange={(e) => setMassStatusId(e.target.value)}
              className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
            >
              <option value="">Выберите статус</option>
              {statuses?.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.name}
                </option>
              ))}
            </select>
            <Button
              onClick={handleMassChangeStatus}
              disabled={!massStatusId || changeStatusMutation.isPending}
            >
              {changeStatusMutation.isPending ? 'Применение...' : 'Применить'}
            </Button>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSelectedIds(new Set())}
          >
            Снять выбор
          </Button>
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 p-4 text-danger-700 dark:border-danger-800 dark:bg-danger-900/20 dark:text-danger-400">
          {error instanceof Error ? error.message : 'Ошибка загрузки данных'}
        </div>
      )}

      {!isLoading && defects.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-[rgb(var(--color-text-secondary))]">Дефекты не найдены</p>
        </div>
      )}

      {viewMode === 'compact' ? (
        <div className="overflow-x-auto">
          <div className="min-w-[800px] space-y-2">
            {defects.length > 0 && (
              <DefectTableHeader
                ordering={filters.ordering || ''}
                onOrderingChange={handleOrderingChange}
              />
            )}
            {defects.map((defect, index) => (
              <DefectCard
                key={defect.id}
                defect={defect}
                compact
                rowNumber={index + 1}
                actions={<DefectRowActions defect={defect} />}
                selectable
                selected={selectedIds.has(defect.id)}
                onSelectChange={(checked) => toggleSelect(defect.id, checked)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {defects.map((defect, index) => (
            <div key={defect.id} className="min-w-0 h-full">
              <DefectCard
                defect={defect}
                compact={false}
                rowNumber={index + 1}
                actions={<DefectRowActions defect={defect} />}
                selectable
                selected={selectedIds.has(defect.id)}
                onSelectChange={(checked) => toggleSelect(defect.id, checked)}
              />
            </div>
          ))}
        </div>
      )}

      <div ref={loadMoreRef} className="py-4">
        {isFetchingNextPage && (
          <div className="flex items-center justify-center">
            <Spinner />
          </div>
        )}
      </div>
    </div>
  );
}
