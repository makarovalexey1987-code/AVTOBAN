import { useState, useCallback, useMemo } from 'react';
import type { AnalyticsFilters, AnalyticsPeriod } from '../types';

const getDefaultDateRange = (period: AnalyticsPeriod): { date_from: string; date_to: string } => {
  const today = new Date();
  const date_to = today.toISOString().split('T')[0];

  let date_from: Date;
  switch (period) {
    case 'day':
      date_from = new Date(today);
      date_from.setDate(date_from.getDate() - 7);
      break;
    case 'week':
      date_from = new Date(today);
      date_from.setDate(date_from.getDate() - 30);
      break;
    case 'month':
      date_from = new Date(today);
      date_from.setMonth(date_from.getMonth() - 12);
      break;
    default:
      date_from = new Date(today);
      date_from.setMonth(date_from.getMonth() - 1);
  }

  return {
    date_from: date_from.toISOString().split('T')[0],
    date_to,
  };
};

export function useAnalyticsFilters(initialPeriod: AnalyticsPeriod = 'month') {
  const defaultDates = useMemo(() => getDefaultDateRange(initialPeriod), [initialPeriod]);

  const [filters, setFilters] = useState<AnalyticsFilters>({
    ...defaultDates,
    period: initialPeriod,
  });

  const updateFilter = useCallback(<K extends keyof AnalyticsFilters>(
    key: K,
    value: AnalyticsFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateFilters = useCallback((newFilters: Partial<AnalyticsFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    const dates = getDefaultDateRange(initialPeriod);
    setFilters({
      ...dates,
      period: initialPeriod,
    });
  }, [initialPeriod]);

  const setPeriod = useCallback((period: AnalyticsPeriod) => {
    const dates = getDefaultDateRange(period);
    setFilters((prev) => ({
      ...prev,
      ...dates,
      period,
    }));
  }, []);

  const setDateRange = useCallback((date_from: string, date_to: string) => {
    setFilters((prev) => ({
      ...prev,
      date_from,
      date_to,
    }));
  }, []);

  return {
    filters,
    updateFilter,
    updateFilters,
    resetFilters,
    setPeriod,
    setDateRange,
  };
}
