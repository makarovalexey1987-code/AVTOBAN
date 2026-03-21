import { useDashboardData } from './useDashboardData';

interface TasksCount {
  total: number;
  assigned: number;
  overdue: number;
  isLoading: boolean;
}

/**
 * Возвращает счётчики задач для badges (навигация).
 * Данные берутся из dashboard API.
 */
export function useTasksCount(): TasksCount {
  const { data, isLoading } = useDashboardData();

  const assigned =
    (data?.stats?.awaitingAction ?? 0) + (data?.stats?.inProgress ?? 0);
  const overdue = data?.stats?.overdue ?? 0;

  return {
    total: assigned + overdue,
    assigned,
    overdue,
    isLoading: isLoading ?? false,
  };
}
