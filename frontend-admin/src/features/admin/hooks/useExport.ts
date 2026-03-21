import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getExportJobs, createExportJob, downloadExport } from '../api';
import type { ExportFilters } from '../types';

const EXPORT_JOBS_KEY = 'admin-export-jobs';

export function useExportJobs(page = 1) {
  return useQuery({
    queryKey: [EXPORT_JOBS_KEY, page],
    queryFn: () => getExportJobs(page),
  });
}

export function useCreateExport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      exportType,
      filters,
      format,
    }: {
      exportType: 'objects' | 'defects' | 'inspections' | 'users' | 'audit-logs';
      filters: ExportFilters;
      format: 'xlsx' | 'csv';
    }) => createExportJob(exportType, filters, format),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [EXPORT_JOBS_KEY] });
    },
  });
}

export function useDownloadExport() {
  return useMutation({
    mutationFn: async ({ id, filename }: { id: string; filename?: string }) => {
      const blob = await downloadExport(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `export_${id}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });
}
