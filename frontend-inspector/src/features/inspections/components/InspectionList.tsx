import { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { Plus, Calendar as CalendarIcon, List, LayoutGrid, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, LegendAccordion, Spinner, type LegendItem } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { getContrastTextColor } from '@/shared/lib/getContrastColor';
import { useInspections } from '../hooks';
import type { InspectionFilters as InspectionFiltersType, Inspection } from '../types';
import { InspectionCard } from './InspectionCard';
import { InspectionFilters } from './InspectionFilters';
import { InspectionTableHeader } from './InspectionTableHeader';

type ViewMode = 'list' | 'calendar' | 'grid';

const INSPECTION_LEGEND_ITEMS: LegendItem[] = [
  {
    id: 'today',
    kind: 'row',
    label: 'Сегодня',
    description: 'Осмотр запланирован на текущую дату',
    accentClassName: 'border-l-primary-500',
  },
  {
    id: 'past-open',
    kind: 'row',
    label: 'Дата прошла, осмотр не завершён',
    description: 'Плановая дата в прошлом, но фактическое завершение не зафиксировано',
    accentClassName: 'border-l-warning-500',
  },
];

function getWeekDays(): string[] {
  return ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
}

function getMonthDays(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = (firstDay.getDay() + 6) % 7;

  const days: (number | null)[] = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }
  return days;
}

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
}

interface CalendarViewProps {
  inspections: Inspection[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

function CalendarView({ inspections, currentDate, onDateChange }: CalendarViewProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = getMonthDays(year, month);
  const weekDays = getWeekDays();

  const inspectionsByDate = useMemo(() => {
    const map: Record<string, Inspection[]> = {};
    inspections.forEach((inspection) => {
      const date = inspection.planned_date.split('T')[0];
      if (!map[date]) {
        map[date] = [];
      }
      map[date].push(inspection);
    });
    return map;
  }, [inspections]);

  const handlePrevMonth = () => {
    onDateChange(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    onDateChange(new Date(year, month + 1, 1));
  };

  const today = new Date();
  const isToday = (day: number | null) => {
    if (!day) return false;
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  return (
    <div className="rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] p-4">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" onClick={handlePrevMonth}>
          &lt;
        </Button>
        <span className="text-lg font-semibold capitalize text-[rgb(var(--color-text))]">
          {formatMonthYear(currentDate)}
        </span>
        <Button variant="ghost" onClick={handleNextMonth}>
          &gt;
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-xs font-medium text-[rgb(var(--color-text-secondary))]"
          >
            {day}
          </div>
        ))}

        {days.map((day, index) => {
          const dateStr = day
            ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            : null;
          const dayInspections = dateStr ? inspectionsByDate[dateStr] || [] : [];

          return (
            <div
              key={index}
              className={`min-h-[80px] rounded-lg border p-1 ${
                day
                  ? 'border-[rgb(var(--color-border))]'
                  : 'border-transparent bg-secondary-50 dark:bg-secondary-900/20'
              } ${isToday(day) ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
            >
              {day && (
                <>
                  <div
                    className={`mb-1 text-right text-xs ${
                      isToday(day)
                        ? 'font-bold text-primary-600'
                        : 'text-[rgb(var(--color-text-secondary))]'
                    }`}
                  >
                    {day}
                  </div>
                  <div className="space-y-0.5">
                    {dayInspections.slice(0, 2).map((inspection) => {
                      const statusColor = inspection.status?.color ?? '#6B7280';
                      return (
                      <Link
                        key={inspection.id}
                        to={`/inspections/${inspection.id}`}
                        className="block truncate rounded px-1 py-0.5 text-xs hover:opacity-80"
                        style={{
                          backgroundColor: `${statusColor}20`,
                          color: getContrastTextColor(statusColor),
                        }}
                      >
                        {inspection.planned_time || ''} {inspection.title}
                      </Link>
                    );})}
                    {dayInspections.length > 2 && (
                      <div className="text-center text-xs text-[rgb(var(--color-text-secondary))]">
                        +{dayInspections.length - 2}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InspectionList() {
  const [filters, setFilters] = useState<InspectionFiltersType>({ exclude_completed: true });
  const [ordering, setOrdering] = useState<string>('-planned_date');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [filtersExpanded, setFiltersExpanded] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const filtersWithOrdering = useMemo(
    () => ({ ...filters, ordering }),
    [filters, ordering]
  );

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
    error,
  } = useInspections(filtersWithOrdering);

  const handleOrderingChange = useCallback((field: string) => {
    setOrdering((prev) =>
      prev === field ? `-${field}` : prev === `-${field}` ? field : `-${field}`
    );
  }, []);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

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
    if (currentRef && viewMode !== 'calendar') {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [handleLoadMore, viewMode]);

  const inspections = data?.pages.flatMap((page) => page.results) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">Осмотры</h1>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
          <div className="inline-flex rounded-lg border border-[rgb(var(--color-border))] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'rounded-md px-2.5 py-1.5 transition-all duration-200',
                viewMode === 'list'
                  ? 'bg-primary-500 text-white'
                  : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]'
              )}
              title="Компактный список"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={cn(
                'rounded-md px-2.5 py-1.5 transition-all duration-200',
                viewMode === 'grid'
                  ? 'bg-primary-500 text-white'
                  : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]'
              )}
              title="Карточки"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={cn(
                'rounded-md px-2.5 py-1.5 transition-all duration-200',
                viewMode === 'calendar'
                  ? 'bg-primary-500 text-white'
                  : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]'
              )}
              title="Календарь"
            >
              <CalendarIcon className="h-4 w-4" />
            </button>
          </div>
          <Link to="/inspections/new">
            <Button className="whitespace-nowrap">
              <Plus className="mr-2 h-4 w-4" />
              Создать осмотр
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
            <InspectionFilters filters={filters} onChange={setFilters} />
          </div>
        )}
      </div>

      <LegendAccordion items={INSPECTION_LEGEND_ITEMS} />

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

      {!isLoading && inspections.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-[rgb(var(--color-text-secondary))]">Осмотры не найдены</p>
        </div>
      )}

      {viewMode === 'calendar' ? (
        <CalendarView
          inspections={inspections}
          currentDate={currentDate}
          onDateChange={setCurrentDate}
        />
      ) : (
        <>
          {viewMode === 'list' && (
            <InspectionTableHeader ordering={ordering} onOrderingChange={handleOrderingChange} />
          )}
          <div
            className={
              viewMode === 'list'
                ? 'space-y-2'
                : 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'
            }
          >
            {inspections.map((inspection, index) => (
              <InspectionCard
                key={inspection.id}
                inspection={inspection}
                compact={viewMode === 'list'}
                rowNumber={viewMode === 'list' ? index + 1 : undefined}
              />
            ))}
          </div>

          <div ref={loadMoreRef} className="py-4">
            {isFetchingNextPage && (
              <div className="flex items-center justify-center">
                <Spinner />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
