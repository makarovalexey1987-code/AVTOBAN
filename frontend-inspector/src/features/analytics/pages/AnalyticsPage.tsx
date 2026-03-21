import { useState, useCallback } from 'react';
import { AnalyticsDashboard, AnalyticsFilters, AnalyticsViewToggle } from '../components';
import { useAnalyticsFilters } from '../hooks';
import type { AnalyticsViewMode } from '../components/AnalyticsViewToggle';

const VIEW_MODE_STORAGE_KEY = 'analytics_view_mode';

function loadViewMode(): AnalyticsViewMode {
  try {
    const stored = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    if (stored === 'summary' || stored === 'detailed') {
      return stored;
    }
  } catch {
    // localStorage not available
  }
  return 'detailed';
}

function saveViewMode(mode: AnalyticsViewMode): void {
  try {
    localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
  } catch {
    // localStorage not available
  }
}

export function AnalyticsPage() {
  const { filters, updateFilter, setPeriod, resetFilters } = useAnalyticsFilters('month');
  const [viewMode, setViewMode] = useState<AnalyticsViewMode>(loadViewMode);

  const handleViewModeChange = useCallback((mode: AnalyticsViewMode) => {
    setViewMode(mode);
    saveViewMode(mode);
  }, []);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">
            Аналитика
          </h1>
          <AnalyticsViewToggle
            value={viewMode}
            onChange={handleViewModeChange}
          />
        </div>
        <AnalyticsFilters
          filters={filters}
          onFilterChange={updateFilter}
          onPeriodChange={setPeriod}
          onReset={resetFilters}
        />
      </div>

      <AnalyticsDashboard filters={filters} viewMode={viewMode} />
    </div>
  );
}
