import { Link } from 'react-router-dom';
import { ChevronRight, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, EmptyState } from '@/shared/ui';
import { formatDeadline } from '@/shared/lib/formatters';
import type { Defect } from '@/shared/types/defect';

interface AwaitingActionWidgetProps {
  defects?: Defect[];
  isLoading?: boolean;
}

export function AwaitingActionWidget({ defects = [], isLoading }: AwaitingActionWidgetProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Ожидают действия</CardTitle>
        <Link
          to="/defects?status=assigned"
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          Смотреть все
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-lg bg-secondary-100 dark:bg-secondary-800" />
            ))}
          </div>
        ) : defects.length === 0 ? (
          <EmptyState
            icon={<AlertTriangle className="h-8 w-8" />}
            title="Нет дефектов, ожидающих действия"
            description="Все назначенные дефекты обработаны"
          />
        ) : (
          <div className="space-y-3">
            {defects.slice(0, 5).map((defect) => {
              const deadline = formatDeadline(defect.reactionDeadline);
              return (
                <Link
                  key={defect.id}
                  to={`/defects/${defect.id}`}
                  className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-3 transition-colors hover:bg-[rgb(var(--color-bg-secondary))]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[rgb(var(--color-text))]">
                      {defect.title}
                    </p>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      {defect.object?.name ?? '-'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={deadline.isOverdue ? 'danger' : deadline.isUrgent ? 'warning' : 'default'}
                    >
                      {deadline.text}
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
