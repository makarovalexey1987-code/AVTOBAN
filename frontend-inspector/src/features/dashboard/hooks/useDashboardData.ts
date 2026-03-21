import { useQuery } from '@tanstack/react-query';
import {
  getDashboardData,
  getOverdueDefects,
  getAwaitingResponse,
  getOnReview,
  getRecentActivity,
  getDefectsDynamics,
} from '../api';
import type { DynamicsPeriod } from '../types';

const STALE_TIME = 5 * 60 * 1000;
const REFETCH_INTERVAL = 5 * 60 * 1000;

export function useDashboardData() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
    staleTime: STALE_TIME,
    refetchInterval: REFETCH_INTERVAL,
  });
}

export function useOverdueDefects(limit = 10) {
  return useQuery({
    queryKey: ['dashboard', 'overdue', limit],
    queryFn: () => getOverdueDefects(limit),
    staleTime: STALE_TIME,
  });
}

export function useAwaitingResponse(limit = 10) {
  return useQuery({
    queryKey: ['dashboard', 'awaiting-response', limit],
    queryFn: () => getAwaitingResponse(limit),
    staleTime: STALE_TIME,
  });
}

export function useOnReview(limit = 10) {
  return useQuery({
    queryKey: ['dashboard', 'on-review', limit],
    queryFn: () => getOnReview(limit),
    staleTime: STALE_TIME,
  });
}

export function useRecentActivity(limit = 20) {
  return useQuery({
    queryKey: ['dashboard', 'activity', limit],
    queryFn: () => getRecentActivity(limit),
    staleTime: STALE_TIME,
  });
}

export function useDefectsDynamics(period: DynamicsPeriod = '30d') {
  return useQuery({
    queryKey: ['dashboard', 'dynamics', period],
    queryFn: () => getDefectsDynamics(period),
    staleTime: STALE_TIME,
  });
}
