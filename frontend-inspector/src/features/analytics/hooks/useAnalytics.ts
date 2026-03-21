import { useQuery } from '@tanstack/react-query';
import {
  getDashboardAnalytics,
  getDefectsDynamics,
  getStatusDistribution,
  getCategoryDistribution,
  getCriticalityDistribution,
  getTopProblematicObjects,
  getContractorEfficiency,
  getSLACompliance,
  getResponseTimeStats,
  getResolutionTimeStats,
  getTrends,
} from '../api';
import type { AnalyticsFilters } from '../types';

export const ANALYTICS_DASHBOARD_KEY = 'analyticsDashboard';
export const DEFECTS_DYNAMICS_KEY = 'defectsDynamics';
export const STATUS_DISTRIBUTION_KEY = 'statusDistribution';
export const CATEGORY_DISTRIBUTION_KEY = 'categoryDistribution';
export const CRITICALITY_DISTRIBUTION_KEY = 'criticalityDistribution';
export const TOP_OBJECTS_KEY = 'topObjects';
export const CONTRACTOR_EFFICIENCY_KEY = 'contractorEfficiency';
export const SLA_COMPLIANCE_KEY = 'slaCompliance';
export const RESPONSE_TIME_KEY = 'responseTime';
export const RESOLUTION_TIME_KEY = 'resolutionTime';
export const TRENDS_KEY = 'trends';

export function useAnalyticsDashboard(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [ANALYTICS_DASHBOARD_KEY, filters],
    queryFn: () => getDashboardAnalytics(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useDefectsDynamics(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [DEFECTS_DYNAMICS_KEY, filters],
    queryFn: () => getDefectsDynamics(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useStatusDistribution(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [STATUS_DISTRIBUTION_KEY, filters],
    queryFn: () => getStatusDistribution(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCategoryDistribution(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [CATEGORY_DISTRIBUTION_KEY, filters],
    queryFn: () => getCategoryDistribution(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCriticalityDistribution(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [CRITICALITY_DISTRIBUTION_KEY, filters],
    queryFn: () => getCriticalityDistribution(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useTopObjects(filters: AnalyticsFilters, limit = 10) {
  return useQuery({
    queryKey: [TOP_OBJECTS_KEY, filters, limit],
    queryFn: () => getTopProblematicObjects(filters, limit),
    staleTime: 1000 * 60 * 5,
  });
}

export function useContractorEfficiency(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [CONTRACTOR_EFFICIENCY_KEY, filters],
    queryFn: () => getContractorEfficiency(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useSLACompliance(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [SLA_COMPLIANCE_KEY, filters],
    queryFn: () => getSLACompliance(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useResponseTimeStats(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [RESPONSE_TIME_KEY, filters],
    queryFn: () => getResponseTimeStats(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useResolutionTimeStats(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [RESOLUTION_TIME_KEY, filters],
    queryFn: () => getResolutionTimeStats(filters),
    staleTime: 1000 * 60 * 5,
  });
}

export function useTrends(filters: AnalyticsFilters) {
  return useQuery({
    queryKey: [TRENDS_KEY, filters],
    queryFn: () => getTrends(filters),
    staleTime: 1000 * 60 * 5,
  });
}
