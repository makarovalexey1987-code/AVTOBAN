import { useState } from 'react';
import { Check, Filter, Loader2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Button, Card, Input } from '@/shared/ui';
import { useNotifications, useMarkAllAsRead } from '../hooks';
import type { NotificationFilters } from '../types';
import { NotificationCard } from './NotificationCard';

const NOTIFICATION_TYPE_OPTIONS = [
  { value: '', label: 'Все типы' },
  { value: 'DEFECT_CREATED', label: 'Создание дефекта' },
  { value: 'DEFECT_ASSIGNED', label: 'Назначение дефекта' },
  { value: 'DEFECT_STATUS_CHANGED', label: 'Изменение статуса' },
  { value: 'DEFECT_DEADLINE_APPROACHING', label: 'Приближение срока' },
  { value: 'DEFECT_OVERDUE', label: 'Просрочка' },
  { value: 'INSPECTION_SCHEDULED', label: 'Осмотр запланирован' },
  { value: 'DISPUTE_OPENED', label: 'Спор открыт' },
  { value: 'DISPUTE_RESOLVED', label: 'Спор разрешен' },
];

const READ_STATUS_OPTIONS = [
  { value: '', label: 'Все' },
  { value: 'false', label: 'Непрочитанные' },
  { value: 'true', label: 'Прочитанные' },
];

export function NotificationList() {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<NotificationFilters>({});

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useNotifications(filters);

  const markAllAsRead = useMarkAllAsRead();

  const notifications = data?.pages.flatMap((page) => page.results) ?? [];
  const hasNotifications = notifications.length > 0;
  const hasUnread = notifications.some((n) => !n.is_read);

  const handleFilterChange = (key: keyof NotificationFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate();
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            variant={showFilters ? 'primary' : 'secondary'}
            size="sm"
            leftIcon={<Filter className="h-4 w-4" />}
            onClick={() => setShowFilters(!showFilters)}
          >
            Фильтры
          </Button>

          {hasUnread && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Check className="h-4 w-4" />}
              onClick={handleMarkAllAsRead}
              isLoading={markAllAsRead.isPending}
            >
              Прочитать все
            </Button>
          )}
        </div>
      </div>

      {showFilters && (
        <Card className="p-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Тип уведомления
              </label>
              <select
                value={filters.notification_type || ''}
                onChange={(e) => handleFilterChange('notification_type', e.target.value)}
                className={cn(
                  'w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]',
                  'px-3 py-2 text-sm text-[rgb(var(--color-text))]',
                  'focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20'
                )}
              >
                {NOTIFICATION_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Статус
              </label>
              <select
                value={filters.is_read === undefined ? '' : String(filters.is_read)}
                onChange={(e) => handleFilterChange('is_read', e.target.value)}
                className={cn(
                  'w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]',
                  'px-3 py-2 text-sm text-[rgb(var(--color-text))]',
                  'focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20'
                )}
              >
                {READ_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Input
                type="date"
                label="Дата от"
                value={filters.date_from || ''}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
              />
            </div>

            <div>
              <Input
                type="date"
                label="Дата до"
                value={filters.date_to || ''}
                onChange={(e) => handleFilterChange('date_to', e.target.value)}
              />
            </div>
          </div>
        </Card>
      )}

      <Card variant="panel" className="overflow-hidden p-0">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          </div>
        ) : hasNotifications ? (
          <>
            <div className="p-2">
              <div className="overflow-hidden rounded-[20px] border border-[rgba(var(--color-border),0.28)] bg-[rgba(var(--color-bg-secondary),0.2)]">
                <div className="divide-y divide-[rgba(var(--color-border),0.26)]">
                  {notifications.map((notification) => (
                    <NotificationCard key={notification.id} notification={notification} />
                  ))}
                </div>
              </div>
            </div>

            {hasNextPage && (
              <div className="border-t border-[rgba(var(--color-border),0.28)] p-4 pt-2">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={handleLoadMore}
                  isLoading={isFetchingNextPage}
                >
                  Загрузить еще
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="py-12 text-center">
            <p className="text-[rgb(var(--color-text-secondary))]">
              Уведомления не найдены
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
