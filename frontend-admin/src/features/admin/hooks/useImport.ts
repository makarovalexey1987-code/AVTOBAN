import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getImportJobs, getImportJob, createImportJob, getImportTemplate } from '../api';

const IMPORT_JOBS_KEY = 'admin-import-jobs';
const IMPORT_JOB_KEY = 'admin-import-job';

export function useImportJobs(page = 1) {
  return useQuery({
    queryKey: [IMPORT_JOBS_KEY, page],
    queryFn: () => getImportJobs(page),
  });
}

export function useImportJob(id: number | undefined) {
  return useQuery({
    queryKey: [IMPORT_JOB_KEY, id],
    queryFn: () => getImportJob(id!),
    enabled: !!id,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data && (data.status === 'pending' || data.status === 'processing')) {
        return 3000;
      }
      return false;
    },
  });
}

export function useCreateImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      file,
      importType,
      onProgress,
    }: {
      file: File;
      importType: string;
      onProgress?: (progress: number) => void;
    }) => createImportJob(file, importType, onProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [IMPORT_JOBS_KEY] });
    },
  });
}

export function useImportTemplate(type: string) {
  return useQuery({
    queryKey: ['import-template', type],
    queryFn: () => getImportTemplate(type),
    enabled: false,
  });
}

export function useDownloadImportTemplate() {
  return useMutation({
    mutationFn: async (type: string) => {
      const blob = await getImportTemplate(type);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `template_${type}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });
}
