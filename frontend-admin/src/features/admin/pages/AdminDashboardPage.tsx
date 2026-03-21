import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Clock,
  Upload,
  Download,
  FileText,
  Settings,
  Activity,
  UserPlus,
  AlertCircle,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '@/shared/ui';
import { Layout } from '@/shared/ui';
import { useAdminStats } from '../hooks';

const ADMIN_MENU = [
  { to: '/users', icon: Users, label: 'Пользователи', description: 'Управление пользователями' },
  { to: '/dictionaries', icon: BookOpen, label: 'Справочники', description: 'Редактирование справочников' },
  { to: '/deadlines', icon: Clock, label: 'Сроки', description: 'Настройка сроков' },
  { to: '/import', icon: Upload, label: 'Импорт', description: 'Импорт данных' },
  { to: '/export', icon: Download, label: 'Экспорт', description: 'Экспорт данных' },
  { to: '/audit', icon: FileText, label: 'Аудит', description: 'Журнал действий' },
  { to: '/settings', icon: Settings, label: 'Настройки', description: 'Системные настройки' },
];

export function AdminDashboardPage() {
  const { data: stats, isLoading } = useAdminStats();

  return (
    <Layout title="Администрирование">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[rgb(var(--color-text))]">
                  {isLoading ? '-' : stats?.total_users}
                </div>
                <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                  Всего пользователей
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[rgb(var(--color-text))]">
                  {isLoading ? '-' : stats?.active_users}
                </div>
                <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                  Активных
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                <UserPlus className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[rgb(var(--color-text))]">
                  {isLoading ? '-' : stats?.new_users_today}
                </div>
                <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                  Новых сегодня
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-yellow-100">
                <AlertCircle className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[rgb(var(--color-text))]">
                  {isLoading ? '-' : stats?.pending_imports}
                </div>
                <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                  Импортов в очереди
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Быстрый доступ</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  {ADMIN_MENU.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex items-center gap-4 rounded-lg border border-[rgb(var(--color-border))] p-4 transition-colors hover:bg-[rgb(var(--color-bg-secondary))]"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(var(--color-bg-secondary))]">
                        <item.icon className="h-5 w-5 text-[rgb(var(--color-primary))]" />
                      </div>
                      <div>
                        <div className="font-medium text-[rgb(var(--color-text))]">
                          {item.label}
                        </div>
                        <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                          {item.description}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Последние действия</CardTitle>
                <Link
                  to="/audit"
                  className="text-sm text-[rgb(var(--color-primary))] hover:underline"
                >
                  Все
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-[rgb(var(--color-primary))] border-t-transparent" />
                </div>
              ) : stats?.recent_actions.length === 0 ? (
                <p className="py-4 text-center text-[rgb(var(--color-text-secondary))]">
                  Нет действий
                </p>
              ) : (
                <div className="space-y-4">
                  {stats?.recent_actions.slice(0, 5).map((action) => (
                    <div
                      key={action.id}
                      className="flex items-start gap-3 border-b border-[rgb(var(--color-border))] pb-3 last:border-0"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[rgb(var(--color-text))]">
                            {action.user?.fullName || 'Система'}
                          </span>
                          <Badge variant="secondary">{action.action}</Badge>
                        </div>
                        <div className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
                          {action.entity_type}: {action.entity_repr}
                        </div>
                        <div className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">
                          {new Date(action.created_at).toLocaleString('ru-RU')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
