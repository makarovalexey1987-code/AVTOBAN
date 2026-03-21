import { apiClient } from '@/shared/api';
import type {
  Defect,
  DefectFilters,
  CreateDefectData,
  UpdateDefectData,
  StatusHistory,
  DefectMedia,
  DefectCategory,
  DefectCriticality,
  DefectStatus,
  DefectTemplate,
  DuplicateCheckResult,
  CursorPaginatedResponse,
} from './types';

const DEFECTS_BASE = '/defects';

type ListResponse<T> = T[] | { results?: T[]; items?: T[] };

function unwrapList<T>(payload: ListResponse<T>): T[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload.results)) {
    return payload.results;
  }
  if (Array.isArray(payload.items)) {
    return payload.items;
  }
  return [];
}

export async function getDefects(
  filters?: DefectFilters,
  cursor?: string
): Promise<CursorPaginatedResponse<Defect>> {
  const params = new URLSearchParams();

  if (cursor) {
    params.append('cursor', cursor);
  }

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      if (key === 'is_overdue') {
        params.append('overdue', String(value));
      } else if (key === 'ordering') {
        params.append('ordering', String(value));
      } else if (key === 'status_code' && filters.status) {
        return;
      } else if (key !== 'ordering') {
        params.append(key, String(value));
      }
    });
  }

  const queryString = params.toString();
  const url = queryString ? `${DEFECTS_BASE}?${queryString}` : DEFECTS_BASE;

  return apiClient.get<CursorPaginatedResponse<Defect>>(url);
}

export async function getDefect(id: string): Promise<Defect> {
  return apiClient.get<Defect>(`${DEFECTS_BASE}/${id}/`);
}

export async function createDefect(data: CreateDefectData): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/`, data);
}

export async function updateDefect(id: string, data: UpdateDefectData): Promise<Defect> {
  return apiClient.patch<Defect>(`${DEFECTS_BASE}/${id}/`, data);
}

export async function copyDefect(id: string): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/from-copy/`);
}

export async function createFromTemplate(
  templateId: number,
  data: Partial<CreateDefectData>
): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${templateId}/from-template/`, data);
}

export async function changeStatus(
  id: string,
  statusId: string,
  comment?: string
): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/status/`, {
    status_id: statusId,
    comment,
  });
}

export async function acceptWork(id: string): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/accept/`);
}

export async function initiateDispute(id: string, reason: string): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/dispute/`, { reason });
}

export async function resolveDefectDispute(
  id: string,
  payload: { outcome: 'return_to_work' | 'reject'; resolution: string }
): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/resolve-dispute/`, payload);
}

export async function submitResolution(id: string, comment?: string): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/submit-resolution/`, { comment });
}

export async function confirmClosure(id: string, comment?: string): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/confirm/`, { comment });
}

export async function rejectClosure(id: string, comment: string): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/reject/`, { comment });
}

export async function assignContractor(id: string, contractorId: number): Promise<Defect> {
  return apiClient.post<Defect>(`${DEFECTS_BASE}/${id}/assign-contractor/`, {
    contractor_id: contractorId,
  });
}

export async function getDefectHistory(id: string): Promise<StatusHistory[]> {
  return apiClient.get<StatusHistory[]>(`${DEFECTS_BASE}/${id}/history`);
}

function getFileType(file: File): 'IMAGE' | 'VIDEO' | 'DOCUMENT' {
  if (file.type.startsWith('video/')) {
    return 'VIDEO';
  }
  if (file.type.startsWith('image/')) {
    return 'IMAGE';
  }
  return 'DOCUMENT';
}

export async function uploadMedia(
  id: string,
  files: File[],
  onProgress?: (progress: number) => void
): Promise<DefectMedia[]> {
  const results: DefectMedia[] = [];
  const totalFiles = files.length;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_type', getFileType(file));

    const media = await apiClient.post<DefectMedia>(`${DEFECTS_BASE}/${id}/media/`, formData, {
      transformRequest: [
        (data, headers) => {
          if (data instanceof FormData) {
            delete (headers as Record<string, string>)['Content-Type'];
          }
          return data;
        },
      ],
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const fileProgress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          const overallProgress = Math.round(((i * 100) + fileProgress) / totalFiles);
          onProgress(overallProgress);
        }
      },
    });
    results.push(media);
  }

  return results;
}

export async function deleteMedia(defectId: string, mediaId: string): Promise<void> {
  return apiClient.delete(`${DEFECTS_BASE}/${defectId}/media/${mediaId}`);
}

export async function checkDuplicates(
  objectId: number | string,
  categoryId: number | string,
  location?: string
): Promise<DuplicateCheckResult> {
  const params = new URLSearchParams({
    object_id: String(objectId),
    category_id: String(categoryId),
  });

  if (location) {
    params.append('location', location);
  }

  return apiClient.get<DuplicateCheckResult>(`${DEFECTS_BASE}/check-duplicates?${params}`);
}

export async function getCategories(): Promise<DefectCategory[]> {
  const response = await apiClient.get<ListResponse<DefectCategory>>('/defects/categories/');
  return unwrapList(response);
}

export async function getCriticalities(): Promise<DefectCriticality[]> {
  const response = await apiClient.get<ListResponse<DefectCriticality>>('/defects/criticalities/');
  return unwrapList(response);
}

export async function getStatuses(): Promise<DefectStatus[]> {
  const response = await apiClient.get<ListResponse<DefectStatus>>('/defects/statuses/');
  return unwrapList(response);
}

export async function getTemplates(): Promise<DefectTemplate[]> {
  const response = await apiClient.get<ListResponse<DefectTemplate>>('/defects/templates/');
  return unwrapList(response);
}
