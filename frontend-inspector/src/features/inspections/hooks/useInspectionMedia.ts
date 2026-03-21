import { useQuery } from '@tanstack/react-query';
import { getInspectionMedia } from '../api';

export const INSPECTION_MEDIA_QUERY_KEY = 'inspection-media';

export function useInspectionMedia(inspectionId: number | string | undefined) {
  const isValidId =
    inspectionId !== undefined &&
    inspectionId !== null &&
    (typeof inspectionId === 'string'
      ? inspectionId.trim().length > 0
      : !Number.isNaN(inspectionId));

  return useQuery({
    queryKey: [INSPECTION_MEDIA_QUERY_KEY, inspectionId],
    queryFn: () => getInspectionMedia(inspectionId!),
    enabled: isValidId,
  });
}
