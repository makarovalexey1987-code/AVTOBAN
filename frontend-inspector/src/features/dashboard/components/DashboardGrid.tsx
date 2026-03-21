import { useIsMobile } from '@/shared/hooks';
import type { DashboardData, DynamicsPeriod } from '../types';
import type { WidgetVisibility } from './DashboardCustomizer';
import {
  StatusSummaryWidget,
  OverdueDefectsWidget,
  AwaitingResponseWidget,
  OnReviewWidget,
  QuickActionsWidget,
  NotificationsFeedWidget,
  DefectsDynamicsWidget,
  RecentActivityWidget,
} from './widgets';

interface DashboardGridProps {
  data?: DashboardData;
  isLoading?: boolean;
  onDynamicsPeriodChange?: (period: DynamicsPeriod) => void;
  widgetVisibility?: WidgetVisibility;
}

export function DashboardGrid({
  data,
  isLoading,
  onDynamicsPeriodChange,
  widgetVisibility,
}: DashboardGridProps) {
  const isMobile = useIsMobile();

  const isVisible = (widgetId: keyof WidgetVisibility): boolean => {
    return widgetVisibility?.[widgetId] ?? true;
  };

  if (isMobile) {
    return (
      <div className="flex flex-col gap-4">
        {isVisible('statusSummary') && (
          <StatusSummaryWidget
            data={data?.status_summary}
            isLoading={isLoading}
            totalDefects={data?.total_defects}
          />
        )}
        {isVisible('quickActions') && <QuickActionsWidget />}
        {isVisible('overdueDefects') && (
          <OverdueDefectsWidget data={data?.overdue_defects} isLoading={isLoading} />
        )}
        {isVisible('awaitingResponse') && (
          <AwaitingResponseWidget data={data?.awaiting_response} isLoading={isLoading} />
        )}
        {isVisible('onReview') && (
          <OnReviewWidget data={data?.on_review} isLoading={isLoading} />
        )}
        {isVisible('defectsDynamics') && (
          <DefectsDynamicsWidget
            data={data?.defects_dynamics}
            isLoading={isLoading}
            onPeriodChange={onDynamicsPeriodChange}
          />
        )}
        {isVisible('notifications') && (
          <NotificationsFeedWidget />
        )}
        {isVisible('recentActivity') && (
          <RecentActivityWidget data={data?.recent_activity} isLoading={isLoading} />
        )}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-4">
      {isVisible('statusSummary') && (
        <div className="lg:col-span-2">
          <StatusSummaryWidget
            data={data?.status_summary}
            isLoading={isLoading}
            totalDefects={data?.total_defects}
          />
        </div>
      )}

      {isVisible('overdueDefects') && (
        <div className="lg:col-span-2">
          <OverdueDefectsWidget data={data?.overdue_defects} isLoading={isLoading} />
        </div>
      )}

      {isVisible('awaitingResponse') && (
        <div className="lg:col-span-2">
          <AwaitingResponseWidget data={data?.awaiting_response} isLoading={isLoading} />
        </div>
      )}

      {isVisible('onReview') && (
        <div className="lg:col-span-2">
          <OnReviewWidget data={data?.on_review} isLoading={isLoading} />
        </div>
      )}

      {isVisible('quickActions') && <QuickActionsWidget />}

      {isVisible('notifications') && (
        <NotificationsFeedWidget />
      )}

      {isVisible('defectsDynamics') && (
        <div className="lg:col-span-2">
          <DefectsDynamicsWidget
            data={data?.defects_dynamics}
            isLoading={isLoading}
            onPeriodChange={onDynamicsPeriodChange}
          />
        </div>
      )}

      {isVisible('recentActivity') && (
        <div className="lg:col-span-2">
          <RecentActivityWidget data={data?.recent_activity} isLoading={isLoading} />
        </div>
      )}
    </div>
  );
}
