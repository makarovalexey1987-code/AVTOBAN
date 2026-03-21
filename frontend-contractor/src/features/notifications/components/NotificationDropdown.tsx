import { Link } from 'react-router-dom';
import { Check, Settings, ArrowRight } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui';
import { useNotifications, useMarkAllAsRead } from '../hooks';
import { NotificationCard } from './NotificationCard';

interface NotificationDropdownProps {
  onClose: () => void;
}

export function NotificationDropdown({ onClose }: NotificationDropdownProps) {
  const { data, isLoading } = useNotifications();
  const markAllAsRead = useMarkAllAsRead();

  const notifications = data?.pages.flatMap((page) => page.results).slice(0, 5) ?? [];
  const hasNotifications = notifications.length > 0;
  const hasUnread = notifications.some((n) => !n.is_read);

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate();
  };

  return (
    <div
      className={cn(
        'absolute right-0 top-full z-50 mt-2 w-96 max-w-[calc(100vw-2rem)]',
        'rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]',
        'shadow-lg'
      )}
    >
      <div className="flex items-center justify-between border-b border-[rgb(var(--color-border))] px-4 py-3">
        <h3 className="text-sm font-semibold text-[rgb(var(--color-text))]">Уведомления</h3>
        <div className="flex items-center gap-2">
          {hasUnread && (
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={markAllAsRead.isPending}
              className={cn(
                'flex items-center gap-1 text-xs text-primary-600 transition-colors',
                'hover:text-primary-700 disabled:opacity-50'
              )}
            >
              <Check className="h-3.5 w-3.5" />
              <span>Прочитать все</span>
            </button>
          )}
          <Link
            to="/notifications/settings"
            onClick={onClose}
            className="text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))]"
            aria-label="Настройки уведомлений"
          >
            <Settings className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
          </div>
        ) : hasNotifications ? (
          <div className="divide-y divide-[rgb(var(--color-border))]">
            {notifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                compact
                onClick={onClose}
              />
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-sm text-[rgb(var(--color-text-secondary))]">
              Нет новых уведомлений
            </p>
          </div>
        )}
      </div>

      <div className="border-t border-[rgb(var(--color-border))] p-2">
        <Link to="/notifications" onClick={onClose}>
          <Button variant="ghost" size="sm" className="w-full justify-center">
            <span>Все уведомления</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
