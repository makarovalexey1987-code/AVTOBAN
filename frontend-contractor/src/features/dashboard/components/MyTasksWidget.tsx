import {
  AlertTriangle,
  Clock,
  CheckCircle,
  MessageSquare,
  AlertCircle,
  Layers,
  CheckCheck,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui';
import type { ContractorDefectStats } from '@/shared/types/defect';

interface MyTasksWidgetProps {
  stats?: ContractorDefectStats;
  isLoading?: boolean;
}

export function MyTasksWidget({ stats, isLoading }: MyTasksWidgetProps) {
  const summaryItems = [
    {
      label: 'Всего дефектов',
      value: stats?.total ?? 0,
      icon: Layers,
      color: 'text-[rgb(var(--color-accent))] bg-[rgb(var(--color-accent))]/10',
    },
    {
      label: 'Устранено',
      value: stats?.resolved ?? 0,
      icon: CheckCheck,
      color: 'text-success-600 bg-success-100 dark:bg-success-900/30',
    },
  ];

  const statusItems = [
    {
      label: 'Ожидают действия',
      value: stats?.awaitingAction ?? 0,
      icon: AlertTriangle,
      color: 'text-warning-600 bg-warning-100 dark:bg-warning-900/30',
    },
    {
      label: 'В работе',
      value: stats?.inProgress ?? 0,
      icon: Clock,
      color: 'text-primary-600 bg-primary-100 dark:bg-primary-900/30',
    },
    {
      label: 'На проверке',
      value: stats?.underReview ?? 0,
      icon: CheckCircle,
      color: 'text-success-600 bg-success-100 dark:bg-success-900/30',
    },
    {
      label: 'В споре',
      value: stats?.disputed ?? 0,
      icon: MessageSquare,
      color: 'text-secondary-600 bg-secondary-100 dark:bg-secondary-800',
    },
    {
      label: 'Просрочено',
      value: stats?.overdue ?? 0,
      icon: AlertCircle,
      color: 'text-danger-600 bg-danger-100 dark:bg-danger-900/30',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Статистика по дефектам</CardTitle>
        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
          Назначенные на вашу организацию
        </p>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-lg bg-secondary-100 dark:bg-secondary-800"
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-lg bg-secondary-100 dark:bg-secondary-800"
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))]">
                Сводка
              </p>
              <div className="grid grid-cols-2 gap-3">
                {summaryItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex items-center gap-3 rounded-lg p-3 ${item.color}`}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-xl font-semibold">{item.value}</p>
                        <p className="text-xs opacity-80">{item.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))]">
                По статусам
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {statusItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex items-center gap-3 rounded-lg p-3 ${item.color}`}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-xl font-semibold">{item.value}</p>
                        <p className="text-xs opacity-80">{item.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
