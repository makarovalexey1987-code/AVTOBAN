import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { CollapsibleCard, Skeleton } from '@/shared/ui';
import { pluralize } from '@/shared/lib/formatters';
import { useNotifications } from '@/features/notifications/hooks';
import { NotificationCard } from '@/features/notifications/components/NotificationCard';

export function NotificationsFeedWidget() {
  const navigate = useNavigate();
  const { data, isLoading } = useNotifications({});

  const notifications = data?.pages.flatMap((page) => page.results) ?? [];
  const displayNotifications = notifications.slice(0, 5);
  const count = notifications.length;

  const handleViewAll = () => {
    navigate('/notifications');
  };

  if (isLoading) {
    return (
      <CollapsibleCard
        id="notifications"
        title="Уведомления"
        icon={<Bell className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />}
        defaultOpen={false}
        className="h-full"
      >
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </CollapsibleCard>
    );
  }

  const collapsedMeta =
    count > 0
      ? `${count} ${pluralize(count, ['уведомление', 'уведомления', 'уведомлений'])}`
      : 'Нет уведомлений';

  return (
    <CollapsibleCard
      id="notifications"
      title="Уведомления"
      icon={<Bell className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />}
      collapsedMeta={collapsedMeta}
      defaultOpen={false}
      className="flex h-full flex-col"
    >
      <div className="flex flex-1 flex-col overflow-auto">
        {displayNotifications.length > 0 ? (
          <div className="divide-y divide-[rgb(var(--color-border))]">
            {displayNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                compact
              />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[120px] items-center justify-center text-[rgb(var(--color-text-secondary))]">
            Нет уведомлений
          </div>
        )}
      </div>
      {count > 0 && (
        <div className="mt-3 border-t border-[rgb(var(--color-border))] pt-3">
          <button
            onClick={handleViewAll}
            className="w-full text-center text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Все уведомления
          </button>
        </div>
      )}
    </CollapsibleCard>
  );
}
