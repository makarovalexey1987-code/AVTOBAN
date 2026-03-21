import { useState, useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Sun,
  Moon,
  RefreshCw,
  Building2,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { useUIStore } from '@/app/store/uiStore';
import { useIsMobile } from '@/shared/hooks';
import { Button, Skeleton } from '@/shared/ui';
import { formatNumber } from '@/shared/lib/formatters';
import {
  DashboardGrid,
  DashboardCustomizer,
  getWidgetVisibility,
  type WidgetVisibility,
} from '../components';
import { useDashboardData, useDefectsDynamics } from '../hooks';
import type { DynamicsPeriod } from '../types';

export function DashboardPage() {
  const { theme, setTheme } = useUIStore();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();

  const [dynamicsPeriod, setDynamicsPeriod] = useState<DynamicsPeriod>('30d');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [widgetVisibility, setWidgetVisibility] = useState<WidgetVisibility>(getWidgetVisibility);
  const pullStartY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: dashboardData, isLoading, refetch } = useDashboardData();
  const { data: dynamicsData, isLoading: isDynamicsLoading } = useDefectsDynamics(dynamicsPeriod);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    await refetch();
    setIsRefreshing(false);
  }, [queryClient, refetch]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (containerRef.current?.scrollTop === 0) {
      pullStartY.current = e.touches[0].clientY;
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (pullStartY.current === null || isRefreshing) return;

      const pullDistance = e.touches[0].clientY - pullStartY.current;
      if (pullDistance > 100 && containerRef.current?.scrollTop === 0) {
        pullStartY.current = null;
        handleRefresh();
      }
    },
    [isRefreshing, handleRefresh]
  );

  const handleTouchEnd = useCallback(() => {
    pullStartY.current = null;
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [queryClient]);

  const mergedData = dashboardData
    ? {
        ...dashboardData,
        defects_dynamics: dynamicsData ?? dashboardData.defects_dynamics,
      }
    : undefined;

  const stats = [
    {
      label: 'Всего объектов',
      value: dashboardData?.total_objects ?? 0,
      icon: Building2,
      color: 'text-primary-100',
      bg: 'bg-primary-600/30',
    },
    {
      label: 'Всего дефектов',
      value: dashboardData?.total_defects ?? 0,
      icon: AlertTriangle,
      color: 'text-warning-100',
      bg: 'bg-warning-600/35',
    },
    {
      label: 'Осмотров',
      value: dashboardData?.total_inspections ?? 0,
      icon: FileText,
      color: 'text-success-100',
      bg: 'bg-success-600/35',
    },
  ];

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-transparent"
      onTouchStart={isMobile ? handleTouchStart : undefined}
      onTouchMove={isMobile ? handleTouchMove : undefined}
      onTouchEnd={isMobile ? handleTouchEnd : undefined}
    >
      {isRefreshing && (
        <div className="flex justify-center py-2">
          <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Обновление...</span>
          </div>
        </div>
      )}

      <main className="py-2">
        <div className="mb-4 flex animate-fade-in-up items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-9 w-9 p-0"
          >
            <RefreshCw className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
          <DashboardCustomizer onVisibilityChange={setWidgetVisibility} />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="h-9 w-9 p-0"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>
        </div>
        <div className="mb-4 flex animate-fade-in-up items-center justify-between gap-4 overflow-x-auto rounded-xl bg-[rgb(var(--color-surface-elevated))] p-3">
          {isLoading ? (
            <>
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center gap-2">
                  <Skeleton className="h-8 w-8 rounded-lg" />
                  <Skeleton className="h-5 w-12" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </>
          ) : (
            stats.map((stat, index) => (
              <div key={stat.label} className="flex items-center gap-2">
                <div className={`rounded-lg p-2 ${stat.bg} ${stat.color}`}>
                  <stat.icon className="h-4 w-4" />
                </div>
                <span className="text-lg font-semibold text-[rgb(var(--color-text))]">
                  {formatNumber(stat.value)}
                </span>
                <span className="whitespace-nowrap text-sm text-[rgb(var(--color-text-secondary))]">
                  {stat.label}
                </span>
                {index < stats.length - 1 && (
                  <div className="ml-4 h-6 w-px bg-[rgb(var(--color-border))]" />
                )}
              </div>
            ))
          )}
        </div>

        <DashboardGrid
          data={mergedData}
          isLoading={isLoading || isDynamicsLoading}
          onDynamicsPeriodChange={setDynamicsPeriod}
          widgetVisibility={widgetVisibility}
        />
      </main>
    </div>
  );
}
