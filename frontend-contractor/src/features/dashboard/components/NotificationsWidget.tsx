import { Bell } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, EmptyState } from '@/shared/ui';
import { formatRelativeTime } from '@/shared/lib/formatters';
import { cn } from '@/shared/lib/cn';
import type { Notification } from '@/shared/types/api';

interface NotificationsWidgetProps {
  notifications?: Notification[];
  isLoading?: boolean;
}

export function NotificationsWidget({ notifications = [], isLoading }: NotificationsWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Уведомления</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-secondary-100 dark:bg-secondary-800" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-8 w-8" />}
            title="Нет уведомлений"
            description="Новых уведомлений нет"
          />
        ) : (
          <div className="space-y-2">
            {notifications.slice(0, 5).map((notification) => (
              <div
                key={notification.id}
                className={cn(
                  'rounded-lg p-3 transition-colors',
                  notification.isRead
                    ? 'bg-transparent'
                    : 'bg-primary-50 dark:bg-primary-900/20'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className={cn(
                      'text-sm',
                      notification.isRead
                        ? 'text-[rgb(var(--color-text-secondary))]'
                        : 'font-medium text-[rgb(var(--color-text))]'
                    )}>
                      {notification.title}
                    </p>
                    {notification.message && (
                      <p className="mt-0.5 text-xs text-[rgb(var(--color-text-secondary))] line-clamp-2">
                        {notification.message}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-[rgb(var(--color-text-secondary))]">
                    {formatRelativeTime(notification.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
