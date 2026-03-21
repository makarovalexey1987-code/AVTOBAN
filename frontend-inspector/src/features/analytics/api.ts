import { apiClient } from '@/shared/api';
import { normalizeDynamicsPeriod, unwrapListPayload, type ListPayload } from '@/shared/lib/analyticsApi';
import type {
  AnalyticsFilters,
  DashboardAnalytics,
  DynamicsData,
  DistributionData,
  TopObject,
  ContractorEfficiency,
  SLAData,
  ResponseTimeStats,
  ResolutionTimeStats,
  TrendsData,
} from './types';

const ANALYTICS_BASE = '/analytics';

function buildQueryParams(filters: AnalyticsFilters): string {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (key === 'period') {
        const normalizedPeriod = normalizeDynamicsPeriod(String(value));
        if (normalizedPeriod) {
          params.append(key, normalizedPeriod);
        }
      } else {
        params.append(key, String(value));
      }
    }
  });

  return params.toString();
}

export async function getDashboardAnalytics(filters: AnalyticsFilters): Promise<DashboardAnalytics> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/dashboard/?${query}` : `${ANALYTICS_BASE}/dashboard/`;
  return apiClient.get<DashboardAnalytics>(url);
}

export async function getDefectsDynamics(filters: AnalyticsFilters): Promise<DynamicsData[]> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/defects/dynamics/?${query}` : `${ANALYTICS_BASE}/defects/dynamics/`;
  const response = await apiClient.get<ListPayload<DynamicsData>>(url);
  return unwrapListPayload(response);
}

export async function getStatusDistribution(filters: AnalyticsFilters): Promise<DistributionData[]> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/defects/distribution/status/?${query}` : `${ANALYTICS_BASE}/defects/distribution/status/`;
  const response = await apiClient.get<ListPayload<DistributionData>>(url);
  return unwrapListPayload(response);
}

export async function getCategoryDistribution(filters: AnalyticsFilters): Promise<DistributionData[]> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/defects/distribution/category/?${query}` : `${ANALYTICS_BASE}/defects/distribution/category/`;
  const response = await apiClient.get<ListPayload<DistributionData>>(url);
  return unwrapListPayload(response);
}

export async function getCriticalityDistribution(filters: AnalyticsFilters): Promise<DistributionData[]> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/defects/distribution/criticality/?${query}` : `${ANALYTICS_BASE}/defects/distribution/criticality/`;
  const response = await apiClient.get<ListPayload<DistributionData>>(url);
  return unwrapListPayload(response);
}

export async function getTopProblematicObjects(
  filters: AnalyticsFilters,
  limit = 10
): Promise<TopObject[]> {
  const query = buildQueryParams({ ...filters });
  const params = query ? `${query}&limit=${limit}` : `limit=${limit}`;
  const response = await apiClient.get<ListPayload<TopObject>>(`${ANALYTICS_BASE}/objects/top-problematic/?${params}`);
  return unwrapListPayload(response);
}

export async function getContractorEfficiency(
  filters: AnalyticsFilters
): Promise<ContractorEfficiency[]> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/contractors/efficiency/?${query}` : `${ANALYTICS_BASE}/contractors/efficiency/`;
  const response = await apiClient.get<ListPayload<ContractorEfficiency>>(url);
  return unwrapListPayload(response);
}

export async function getSLACompliance(filters: AnalyticsFilters): Promise<SLAData[]> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/sla/?${query}` : `${ANALYTICS_BASE}/sla/`;
  return apiClient.get<SLAData[]>(url);
}

interface BackendResponseTimeStats {
  average_days?: number;
  min_days?: number;
  max_days?: number;
  median_days?: number;
  total_count?: number;
  distribution?: { range: string; count: number }[];
}

function adaptResponseTimeStats(backend: BackendResponseTimeStats): ResponseTimeStats {
  const toHours = (days: number | undefined) => ((days ?? 0) * 24);
  return {
    avg_hours: toHours(backend.average_days),
    median_hours: toHours(backend.median_days),
    min_hours: toHours(backend.min_days),
    max_hours: toHours(backend.max_days),
    distribution: Array.isArray(backend.distribution) ? backend.distribution : [],
  };
}

export async function getResponseTimeStats(filters: AnalyticsFilters): Promise<ResponseTimeStats> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/response-time/?${query}` : `${ANALYTICS_BASE}/response-time/`;
  const raw = await apiClient.get<BackendResponseTimeStats>(url);
  return adaptResponseTimeStats(raw);
}

interface BackendResolutionTimeStats {
  average_days?: number;
  min_days?: number;
  max_days?: number;
  median_days?: number;
  total_count?: number;
  distribution?: { range: string; count: number }[];
}

function adaptResolutionTimeStats(backend: BackendResolutionTimeStats): ResolutionTimeStats {
  const n = (v: number | undefined) => v ?? 0;
  return {
    avg_days: n(backend.average_days),
    median_days: n(backend.median_days),
    min_days: n(backend.min_days),
    max_days: n(backend.max_days),
    distribution: Array.isArray(backend.distribution) ? backend.distribution : [],
  };
}

export async function getResolutionTimeStats(filters: AnalyticsFilters): Promise<ResolutionTimeStats> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/resolution-time/?${query}` : `${ANALYTICS_BASE}/resolution-time/`;
  const raw = await apiClient.get<BackendResolutionTimeStats>(url);
  return adaptResolutionTimeStats(raw);
}

export async function getTrends(filters: AnalyticsFilters): Promise<TrendsData[]> {
  const query = buildQueryParams(filters);
  const url = query ? `${ANALYTICS_BASE}/trends/?${query}` : `${ANALYTICS_BASE}/trends/`;
  return apiClient.get<TrendsData[]>(url);
}
