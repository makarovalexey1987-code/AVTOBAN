import { Link } from 'react-router-dom';
import { ArrowLeft, Settings } from 'lucide-react';
import { Button } from '@/shared/ui';
import { NotificationSettings } from '../components';

export function NotificationSettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/notifications">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Назад
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400">
          <Settings className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">
            Настройки уведомлений
          </h1>
          <p className="text-sm text-[rgb(var(--color-text-secondary))]">
            Управление каналами и параметрами доставки
          </p>
        </div>
      </div>

      <NotificationSettings />
    </div>
  );
}
