import { Bell } from 'lucide-react';
import { NotificationList } from '../components';

export function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
          <Bell className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">Уведомления</h1>
          <p className="text-sm text-[rgb(var(--color-text-secondary))]">
            История всех уведомлений системы
          </p>
        </div>
      </div>

      <NotificationList />
    </div>
  );
}
