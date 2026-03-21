import { Moon, Sun, Bell, Smartphone, Info, Building2 } from 'lucide-react';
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
              <Button variant="outline-light" size="sm" onClick={toggleTheme}>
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
                  Push-уведомления
                </span>
              </div>
              <span className="text-sm text-[rgb(var(--color-text-secondary))]">
                Включены
              </span>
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
                  <Building2 className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                  <span className="text-[rgb(var(--color-text))]">
                    Организация
                  </span>
                </div>
                <span className="text-sm text-right text-[rgb(var(--color-text-secondary))] max-w-[65%] truncate" title={user?.organization?.trim() || undefined}>
                  {user?.organization?.trim() || 'Не указано'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Info className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                  <span className="text-[rgb(var(--color-text))]">
                    Пользователь
                  </span>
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
