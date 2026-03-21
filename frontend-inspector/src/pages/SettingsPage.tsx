import { Link } from 'react-router-dom';
import { Moon, Sun, Bell, Smartphone, Info } from 'lucide-react';
import { useAuthContext } from '@/app/providers';
import { Card, CardContent, Button } from '@/shared/ui';
import { useTheme } from '@/shared/hooks/useTheme';

export function SettingsPage() {
  const { user } = useAuthContext();
  const { toggleTheme, isDark } = useTheme();

  return (
    <div className="space-y-4">
      <Card>
        <CardContent>
          <h3 className="mb-4 font-medium text-[rgb(var(--color-text))]">
            Тема оформления
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isDark ? (
                <Moon className="h-5 w-5 text-primary-400" />
              ) : (
                <Sun className="h-5 w-5 text-warning-500" />
              )}
              <span className="text-[rgb(var(--color-text))]">
                {isDark ? 'Тёмная тема' : 'Светлая тема'}
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              Переключить
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h3 className="mb-4 font-medium text-[rgb(var(--color-text))]">
            Уведомления
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
              <span className="text-[rgb(var(--color-text))]">
                Настройки уведомлений
              </span>
            </div>
            <Link
              to="/notifications/settings"
              className="inline-flex h-9 items-center justify-center rounded-xl border border-[rgb(var(--color-border))] bg-transparent px-3.5 text-xs font-semibold text-[rgb(var(--color-text))] transition-all hover:bg-[rgb(var(--color-surface))]/70 focus:outline-none focus:ring-2 focus:ring-primary-400"
            >
              Настроить
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h3 className="mb-4 font-medium text-[rgb(var(--color-text))]">
            Приложение
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                <span className="text-[rgb(var(--color-text))]">Версия</span>
              </div>
              <span className="text-sm text-[rgb(var(--color-text-secondary))]">
                1.0.0
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Info className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                <span className="text-[rgb(var(--color-text))]">Пользователь</span>
              </div>
              <span className="text-sm text-[rgb(var(--color-text-secondary))]">
                {user?.email || 'Не указано'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
