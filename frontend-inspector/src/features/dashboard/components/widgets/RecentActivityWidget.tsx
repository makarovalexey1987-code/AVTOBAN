import { useNavigate } from 'react-router-dom';
import { Activity, AlertTriangle, CheckCircle, RefreshCw, ClipboardCheck } from 'lucide-react';
import { CollapsibleCard, Skeleton } from '@/shared/ui';
import { formatRelativeTime } from '@/shared/lib/formatters';
import type { ActivityItem } from '../../types';

interface RecentActivityWidgetProps {
  data?: ActivityItem[];
  isLoading?: boolean;
}

const activityIcons = {
  defect_created: AlertTriangle,
  defect_closed: CheckCircle,
  status_changed: RefreshCw,
  inspection_completed: ClipboardCheck,
};

const activityColors = {
  defect_created: 'bg-warning-100 text-warning-600 dark:bg-warning-900 dark:text-warning-400',
  defect_closed: 'bg-success-100 text-success-600 dark:bg-success-900 dark:text-success-400',
  status_changed: 'bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-400',
  inspection_completed:
    'bg-secondary-100 text-secondary-600 dark:bg-secondary-800 dark:text-secondary-400',
};

const defaultActivityColor =
  'bg-[rgb(var(--color-bg-secondary))] text-[rgb(var(--color-text-secondary))]';

export function RecentActivityWidget({ data, isLoading }: RecentActivityWidgetProps) {
  const navigate = useNavigate();

  const handleViewAll = () => {
    navigate('/activity');
  };

  if (isLoading) {
    return (
      <CollapsibleCard
        id="recentActivity"
        title="Последняя активность"
        icon={<Activity className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />}
        defaultOpen={false}
        className="h-full"
      >
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      </CollapsibleCard>
    );
  }

  return (
    <CollapsibleCard
      id="recentActivity"
      title="Последняя активность"
      icon={<Activity className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />}
      defaultOpen={false}
      className="flex h-full flex-col"
    >
      <div className="flex flex-1 flex-col overflow-auto">
        {data && data.length > 0 ? (
          <div className="relative">
            <div className="absolute bottom-0 left-4 top-0 w-px bg-[rgb(var(--color-border))]" />
            <div className="space-y-4">
              {data.map((item) => {
                const Icon = activityIcons[item.type] ?? Activity;
                const colorClass = activityColors[item.type] ?? defaultActivityColor;

                return (
                  <div key={item.id} className="relative flex items-start gap-4 pl-8">
                    <div
                      className={`absolute left-2 top-1 flex h-5 w-5 items-center justify-center rounded-full ${colorClass}`}
                    >
                      <Icon className="h-3 w-3" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[rgb(var(--color-text))]">
                        {item.description}
                      </p>
                      <p className="mt-0.5 text-xs text-[rgb(var(--color-text-secondary))]">
                        {formatRelativeTime(item.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex min-h-[120px] items-center justify-center text-[rgb(var(--color-text-secondary))]">
            Нет активности
          </div>
        )}
      </div>
      {data && data.length > 0 && (
        <div className="mt-3 border-t border-[rgb(var(--color-border))] pt-3">
          <button
            onClick={handleViewAll}
            className="w-full text-center text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Вся активность
          </button>
        </div>
      )}
    </CollapsibleCard>
  );
}
