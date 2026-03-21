import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  uploadMedia,
  deleteMedia,
  checkDuplicates,
  getCategories,
  getCriticalities,
  getTemplates,
} from '../api';
import { DEFECT_QUERY_KEY } from './useDefect';

export const DEFECT_CATEGORIES_QUERY_KEY = 'defect-categories';
export const DEFECT_CRITICALITIES_QUERY_KEY = 'defect-criticalities';
export const DEFECT_TEMPLATES_QUERY_KEY = 'defect-templates';

export function useUploadMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      defectId,
      files,
      onProgress,
    }: {
      defectId: string;
      files: File[];
      onProgress?: (progress: number) => void;
    }) => uploadMedia(defectId, files, onProgress),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.defectId] });
    },
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ defectId, mediaId }: { defectId: string; mediaId: string }) =>
      deleteMedia(defectId, mediaId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DEFECT_QUERY_KEY, variables.defectId] });
    },
  });
}

export function useCheckDuplicates(
  objectId: string | number | undefined,
  categoryId: string | undefined,
  location?: string
) {
  return useQuery({
    queryKey: ['duplicate-check', objectId, categoryId, location],
    queryFn: () => checkDuplicates(objectId!, categoryId!, location),
    enabled: !!objectId && !!categoryId,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: [DEFECT_CATEGORIES_QUERY_KEY],
    queryFn: getCategories,
    staleTime: 1000 * 60 * 60,
  });
}

export function useCriticalities() {
  return useQuery({
    queryKey: [DEFECT_CRITICALITIES_QUERY_KEY],
    queryFn: getCriticalities,
    staleTime: 1000 * 60 * 60,
  });
}

export function useTemplates() {
  return useQuery({
    queryKey: [DEFECT_TEMPLATES_QUERY_KEY],
    queryFn: getTemplates,
    staleTime: 1000 * 60 * 60,
  });
}
