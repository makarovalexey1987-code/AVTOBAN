import { apiClient } from '@/shared/api';
import { normalizeDynamicsPeriod, unwrapListPayload, type ListPayload } from '@/shared/lib/analyticsApi';
import type {
  DashboardData,
  DefectSummary,
  ActivityItem,
  DefectsDynamicsItem,
  DynamicsPeriod,
} from './types';

const ANALYTICS_BASE = '/analytics';
const DEFECTS_BASE = '/defects';

export async function getDashboardData(): Promise<DashboardData> {
  return apiClient.get<DashboardData>(`${ANALYTICS_BASE}/dashboard/`);
}

export async function getOverdueDefects(limit = 10): Promise<DefectSummary[]> {
  return apiClient.get<DefectSummary[]>(DEFECTS_BASE, {
    params: { 
      limit,
      overdue: true,
      ordering: '-response_deadline',
    },
  });
}

export async function getAwaitingResponse(limit = 10): Promise<DefectSummary[]> {
  return apiClient.get<DefectSummary[]>(DEFECTS_BASE, {
    params: { 
      limit,
      status: 'awaiting_response',
      ordering: '-created_at',
    },
  });
}

export async function getOnReview(limit = 10): Promise<DefectSummary[]> {
  return apiClient.get<DefectSummary[]>(DEFECTS_BASE, {
    params: { 
      limit,
      status: 'on_review',
      ordering: '-created_at',
    },
  });
}

export async function getRecentActivity(limit = 20): Promise<ActivityItem[]> {
  return apiClient.get<ActivityItem[]>(`${DEFECTS_BASE}/activity/`, {
    params: { limit },
  });
}

export async function getDefectsDynamics(
  period: DynamicsPeriod = '30d'
): Promise<DefectsDynamicsItem[]> {
  const normalizedPeriod = normalizeDynamicsPeriod(period);
  const response = await apiClient.get<ListPayload<{ period?: string; date?: string; created: number; closed: number }>>(
    `${ANALYTICS_BASE}/defects/dynamics/`,
    { params: { period: normalizedPeriod } }
  );
  const items = unwrapListPayload(response);
  return items.map((item) => ({
    date: item.date ?? item.period ?? '',
    created: item.created,
    closed: item.closed,
  }));
}
