import { useState, useRef, useCallback } from 'react';
import { cn } from '@/shared/lib/cn';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { MyTasksWidget } from './MyTasksWidget';
import { AwaitingActionWidget } from './AwaitingActionWidget';
import { InProgressWidget } from './InProgressWidget';
import { InspectionInvitesWidget } from './InspectionInvitesWidget';
import { NotificationsWidget } from './NotificationsWidget';
import { MyObjectsWidget } from './MyObjectsWidget';
import { WarrantyObligationsWidget } from './WarrantyObligationsWidget';
import { WarrantyCasesWidget } from './WarrantyCasesWidget';
import type { ContractorDefectStats, Defect } from '@/shared/types/defect';
import type { InspectionInvite } from '@/shared/types/inspection';
import type { Notification } from '@/shared/types/api';
import type { ContractorObject } from '../api';

interface DashboardTabsProps {
  stats?: ContractorDefectStats;
  awaitingAction?: Defect[];
  inProgress?: Defect[];
  inspectionInvites?: InspectionInvite[];
  notifications?: Notification[];
  warrantyCases?: Defect[];
  myObjects?: ContractorObject[];
  warrantyObligations?: ContractorObject[];
  isLoading?: boolean;
}

interface Tab {
  id: string;
  label: string;
  count?: number;
}

export function DashboardTabs({
  stats,
  awaitingAction = [],
  inProgress = [],
  inspectionInvites = [],
  notifications = [],
  warrantyCases = [],
  myObjects = [],
  warrantyObligations = [],
  isLoading,
}: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState('tasks');
  const isMobile = useIsMobile();
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const pendingInvites = inspectionInvites.filter(
    (i) => i.participationStatus === 'pending'
  );
  const unreadNotifications = notifications.filter((n) => !n.isRead);

  const tabs: Tab[] = [
    {
      id: 'tasks',
      label: 'Задачи',
      count: (stats?.awaitingAction ?? 0) + (stats?.inProgress ?? 0),
    },
    {
      id: 'objects',
      label: 'Мои объекты',
      count: myObjects.length,
    },
    {
      id: 'warranty-obligations',
      label: 'Гарантийные обязательства',
      count: warrantyObligations.length,
    },
    {
      id: 'warranty-cases',
      label: 'Гарантийные случаи',
      count: warrantyCases.length,
    },
    {
      id: 'in-progress',
      label: 'В работе',
      count: inProgress.length,
    },
    {
      id: 'invites',
      label: 'Приглашения',
      count: pendingInvites.length,
    },
    {
      id: 'notifications',
      label: 'Уведомления',
      count: unreadNotifications.length,
    },
  ];

  const currentTabIndex = tabs.findIndex((t) => t.id === activeTab);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartX.current === null || touchStartY.current === null) return;

      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchEndX - touchStartX.current;
      const deltaY = touchEndY - touchStartY.current;

      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
        if (deltaX > 0 && currentTabIndex > 0) {
          setActiveTab(tabs[currentTabIndex - 1].id);
        } else if (deltaX < 0 && currentTabIndex < tabs.length - 1) {
          setActiveTab(tabs[currentTabIndex + 1].id);
        }
      }

      touchStartX.current = null;
      touchStartY.current = null;
    },
    [currentTabIndex, tabs]
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'tasks':
        return (
          <div className="space-y-4">
            <MyTasksWidget stats={stats} isLoading={isLoading} />
            <AwaitingActionWidget defects={awaitingAction} isLoading={isLoading} />
          </div>
        );
      case 'objects':
        return <MyObjectsWidget objects={myObjects} isLoading={isLoading} />;
      case 'warranty-obligations':
        return (
          <WarrantyObligationsWidget objects={warrantyObligations} isLoading={isLoading} />
        );
      case 'warranty-cases':
        return <WarrantyCasesWidget defects={warrantyCases} isLoading={isLoading} />;
      case 'in-progress':
        return <InProgressWidget defects={inProgress} isLoading={isLoading} />;
      case 'invites':
        return (
          <InspectionInvitesWidget invites={inspectionInvites} isLoading={isLoading} />
        );
      case 'notifications':
        return <NotificationsWidget notifications={notifications} isLoading={isLoading} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="surface-panel overflow-hidden rounded-xl">
        <div
          className="scrollbar-hide flex overflow-x-auto border-b border-[rgb(var(--color-border))]"
          role="tablist"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition-colors',
                'hover:text-[rgb(var(--color-text))]',
                activeTab === tab.id
                  ? 'text-[rgb(var(--color-accent))]'
                  : 'text-[rgb(var(--color-text-secondary))]'
              )}
            >
              {tab.label}
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span
                  className={cn(
                    'flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold',
                    activeTab === tab.id
                      ? 'bg-[rgb(var(--color-accent))] text-white'
                      : 'bg-[rgb(var(--color-bg-secondary))] text-[rgb(var(--color-text-secondary))]'
                  )}
                >
                  {tab.count > 99 ? '99+' : tab.count}
                </span>
              )}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[rgb(var(--color-accent))]" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        onTouchStart={isMobile ? handleTouchStart : undefined}
        onTouchEnd={isMobile ? handleTouchEnd : undefined}
        className="min-h-[200px]"
      >
        {renderTabContent()}
      </div>
    </div>
  );
}
