import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { getReportTypes, getReports, getReport, getReportStatus } from '../api';

export const REPORT_TYPES_QUERY_KEY = 'reportTypes';
export const REPORTS_QUERY_KEY = 'reports';
export const REPORT_QUERY_KEY = 'report';
export const REPORT_STATUS_QUERY_KEY = 'reportStatus';

export function useReportTypes() {
  return useQuery({
    queryKey: [REPORT_TYPES_QUERY_KEY],
    queryFn: getReportTypes,
    staleTime: 1000 * 60 * 10,
  });
}

export function useReports() {
  return useInfiniteQuery({
    queryKey: [REPORTS_QUERY_KEY],
    queryFn: ({ pageParam = 1 }) => getReports(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.next) {
        return allPages.length + 1;
      }
      return undefined;
    },
  });
}

export function useReport(id: number | undefined) {
  return useQuery({
    queryKey: [REPORT_QUERY_KEY, id],
    queryFn: () => getReport(id!),
    enabled: !!id,
  });
}

export function useReportStatus(id: number | undefined, enabled = true) {
  return useQuery({
    queryKey: [REPORT_STATUS_QUERY_KEY, id],
    queryFn: () => getReportStatus(id!),
    enabled: !!id && enabled,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data?.status === 'PENDING' || data?.status === 'GENERATING') {
        return 2000;
      }
      return false;
    },
  });
}
