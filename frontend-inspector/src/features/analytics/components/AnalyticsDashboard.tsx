import { Suspense, lazy } from 'react';
import { BarChart3, PieChart, Clock, TrendingUp } from 'lucide-react';
import { Card, CardContent, Spinner } from '@/shared/ui';
import { useAnalyticsDashboard } from '../hooks';
import { AnalyticsSection } from './AnalyticsSection';
import { ChartSkeleton } from './ChartSkeleton';
import { LazyChart } from './LazyChart';
import type { AnalyticsFilters } from '../types';
import type { AnalyticsViewMode } from './AnalyticsViewToggle';

const DefectsDynamicsChart = lazy(() => import('./DefectsDynamicsChart').then(m => ({ default: m.DefectsDynamicsChart })));
const StatusDistributionChart = lazy(() => import('./StatusDistributionChart').then(m => ({ default: m.StatusDistributionChart })));
const CategoryDistributionChart = lazy(() => import('./CategoryDistributionChart').then(m => ({ default: m.CategoryDistributionChart })));
const TopObjectsChart = lazy(() => import('./TopObjectsChart').then(m => ({ default: m.TopObjectsChart })));
const ContractorEfficiencyChart = lazy(() => import('./ContractorEfficiencyChart').then(m => ({ default: m.ContractorEfficiencyChart })));
const SLAComplianceChart = lazy(() => import('./SLAComplianceChart').then(m => ({ default: m.SLAComplianceChart })));
const ResponseTimeChart = lazy(() => import('./ResponseTimeChart').then(m => ({ default: m.ResponseTimeChart })));
const TrendsComparison = lazy(() => import('./TrendsComparison').then(m => ({ default: m.TrendsComparison })));

interface AnalyticsDashboardProps {
  filters: AnalyticsFilters;
  viewMode?: AnalyticsViewMode;
}

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  color?: 'default' | 'success' | 'warning' | 'error';
}

function safeNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return 0;
}

function StatCard({ title, value, subtitle, color = 'default' }: StatCardProps) {
  const colorClasses = {
    default: 'text-[rgb(var(--color-text))]',
    success: 'text-success-500',
    warning: 'text-warning-500',
    error: 'text-danger-500',
  };

  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-[rgb(var(--color-text-secondary))]">{title}</p>
        <p className={`text-3xl font-bold ${colorClasses[color]}`}>{value}</p>
        {subtitle && (
          <p className="text-xs text-[rgb(var(--color-text-secondary))] mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function AnalyticsDashboard({ filters, viewMode = 'detailed' }: AnalyticsDashboardProps) {
  const { data: dashboard, isLoading } = useAnalyticsDashboard(filters);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  const showDetailedSections = viewMode === 'detailed';
  const totalDefects = safeNumber(dashboard?.total_defects);
  const openDefects = safeNumber(dashboard?.open_defects);
  const closedDefects = safeNumber(dashboard?.closed_defects);
  const overdueDefects = safeNumber(dashboard?.overdue_defects);
  const avgResolutionTime = safeNumber(dashboard?.avg_resolution_time);
  const slaCompliance = safeNumber(dashboard?.sla_compliance);

  return (
    <div className="space-y-4">
      <AnalyticsSection
        id="overview"
        title="Обзор"
        icon={<TrendingUp className="h-5 w-5" />}
        defaultOpen={true}
      >
        <div className="space-y-6">
          {dashboard && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard
                title="Всего дефектов"
                value={totalDefects.toLocaleString('ru-RU')}
              />
              <StatCard
                title="Открытых"
                value={openDefects.toLocaleString('ru-RU')}
                color="warning"
              />
              <StatCard
                title="Закрытых"
                value={closedDefects.toLocaleString('ru-RU')}
                color="success"
              />
              <StatCard
                title="Просроченных"
                value={overdueDefects.toLocaleString('ru-RU')}
                color="error"
              />
              <StatCard
                title="Ср. время устранения"
                value={`${avgResolutionTime.toFixed(1)} дн.`}
              />
              <StatCard
                title="Соблюдение SLA"
                value={`${slaCompliance.toFixed(1)}%`}
                color={slaCompliance >= 80 ? 'success' : slaCompliance >= 50 ? 'warning' : 'error'}
              />
            </div>
          )}

          <Suspense fallback={<ChartSkeleton height={200} variant="line" />}>
            <TrendsComparison filters={filters} />
          </Suspense>
        </div>
      </AnalyticsSection>

      {showDetailedSections && (
        <>
          <AnalyticsSection
            id="defects-dynamics"
            title="Динамика дефектов"
            icon={<BarChart3 className="h-5 w-5" />}
            defaultOpen={false}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LazyChart height={300} variant="bar">
                <Suspense fallback={<ChartSkeleton height={300} variant="bar" />}>
                  <DefectsDynamicsChart filters={filters} />
                </Suspense>
              </LazyChart>
              <LazyChart height={300} variant="pie">
                <Suspense fallback={<ChartSkeleton height={300} variant="pie" />}>
                  <StatusDistributionChart filters={filters} />
                </Suspense>
              </LazyChart>
            </div>
          </AnalyticsSection>

          <AnalyticsSection
            id="distribution"
            title="Распределение"
            icon={<PieChart className="h-5 w-5" />}
            defaultOpen={false}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LazyChart height={300} variant="pie">
                <Suspense fallback={<ChartSkeleton height={300} variant="pie" />}>
                  <CategoryDistributionChart filters={filters} />
                </Suspense>
              </LazyChart>
              <LazyChart height={300} variant="bar">
                <Suspense fallback={<ChartSkeleton height={300} variant="bar" />}>
                  <TopObjectsChart filters={filters} />
                </Suspense>
              </LazyChart>
            </div>
          </AnalyticsSection>

          <AnalyticsSection
            id="sla-efficiency"
            title="SLA и эффективность"
            icon={<Clock className="h-5 w-5" />}
            defaultOpen={false}
          >
            <div className="space-y-6">
              <LazyChart height={300} variant="line">
                <Suspense fallback={<ChartSkeleton height={300} variant="line" />}>
                  <SLAComplianceChart filters={filters} />
                </Suspense>
              </LazyChart>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <LazyChart height={300} variant="bar">
                  <Suspense fallback={<ChartSkeleton height={300} variant="bar" />}>
                    <ResponseTimeChart filters={filters} />
                  </Suspense>
                </LazyChart>
                <LazyChart height={300} variant="bar">
                  <Suspense fallback={<ChartSkeleton height={300} variant="bar" />}>
                    <ContractorEfficiencyChart filters={filters} />
                  </Suspense>
                </LazyChart>
              </div>
            </div>
          </AnalyticsSection>
        </>
      )}
    </div>
  );
}
