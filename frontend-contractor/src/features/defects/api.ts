import { apiClient, API_ENDPOINTS } from '@/shared/api';
import type { Defect, DefectHistoryItem, DefectStatus, SubmitResolutionDto } from '@/shared/types/defect';
import type { PaginatedResponse, QueryParams } from '@/shared/types/api';

const STATUS_CODE_MAP: Record<string, DefectStatus> = {
  NEW: 'new',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  ON_REVIEW: 'under_review',
  CLOSED: 'resolved',
  IN_DISPUTE: 'disputed',
  REJECTED: 'rejected',
};

const STATUS_NAME_MAP: Record<string, DefectStatus> = {
  'Новый': 'new',
  'Назначен': 'assigned',
  'В работе': 'in_progress',
  'На проверке': 'under_review',
  'Закрыт': 'resolved',
  'В споре': 'disputed',
  'Отклонен': 'rejected',
};

function resolveStatus(raw: Record<string, unknown>): DefectStatus {
  const statusObj = raw.status as { code?: string } | undefined;
  if (statusObj?.code) return STATUS_CODE_MAP[statusObj.code] ?? 'new';
  const statusName = raw.status_name as string | undefined;
  if (statusName) return STATUS_NAME_MAP[statusName] ?? 'new';
  return 'new';
}

function mapDefectFromApi(raw: Record<string, unknown>): Defect {
  const status = resolveStatus(raw);
  const object = (raw.object as { id?: string; name?: string; address?: string }) ?? {};
  const objectId = object.id ?? raw.object_id ?? raw.object_code;
  const objectName = object.name ?? (raw.object_name as string) ?? '';
  const objectAddress = object.address ?? '';
  const criticality = (raw.criticality as { level?: number }) ?? {};
  const severity = criticality.level === 1 ? 'critical' : criticality.level === 2 ? 'high' : criticality.level === 3 ? 'medium' : 'low';
  const createdBy = (raw.created_by as { id?: string; full_name?: string }) ?? {};
  const createdByName = createdBy.full_name ?? (raw.created_by_name as string) ?? '';
  const assignedContractor = (raw.assigned_contractor as { id?: string }) ?? null;
  return {
    id: String(raw.id ?? ''),
    code: raw.code != null ? String(raw.code) : undefined,
    objectId: String(objectId ?? ''),
    object: { id: String(objectId ?? ''), name: String(objectName), address: String(objectAddress) },
    title: String(raw.title ?? ''),
    description: raw.description != null ? String(raw.description) : undefined,
    severity,
    status,
    location: raw.location != null ? String(raw.location) : undefined,
    zone: undefined,
    photoIds: [],
    photos: [],
    inspectorId: String(createdBy.id ?? ''),
    inspectorName: String(createdByName),
    contractorId: assignedContractor ? String(assignedContractor.id) : '',
    assignedAt: raw.created_at ? String(raw.created_at) : '',
    reactionDeadline: raw.response_deadline ? String(raw.response_deadline) : '',
    resolutionDeadline: raw.resolution_deadline ? String(raw.resolution_deadline) : '',
    createdAt: String(raw.created_at ?? ''),
    updatedAt: String(raw.updated_at ?? ''),
    roadAddress: (raw.road_address as Record<string, unknown>) ?? undefined,
    processType: raw.process_type != null ? String(raw.process_type) : undefined,
    isWarrantyCase: Boolean(raw.is_warranty_case),
    isOverdue: Boolean(raw.is_overdue),
    mediaCount: raw.media_count != null ? Number(raw.media_count) : undefined,
  };
}

type DefectListResponse = PaginatedResponse<Record<string, unknown>> & {
  results?: Record<string, unknown>[];
  items?: Record<string, unknown>[];
};

export async function fetchMyDefects(params?: QueryParams): Promise<PaginatedResponse<Defect>> {
  const res = await apiClient.get<DefectListResponse>(API_ENDPOINTS.defects.my, { params });
  const items = res.results ?? res.items ?? (Array.isArray(res) ? res : []);
  return {
    ...res,
    results: items.map(mapDefectFromApi),
    items: items.map(mapDefectFromApi),
  } as PaginatedResponse<Defect>;
}

export async function fetchDefect(id: string): Promise<Defect> {
  const raw = await apiClient.get<Record<string, unknown>>(API_ENDPOINTS.defects.byId(id));
  return mapDefectFromApi(raw);
}

/** Ответ `/defects/:id/history/` — StatusHistorySerializer (snake_case, вложенные статусы). */
function mapDefectHistoryFromApi(raw: Record<string, unknown>): DefectHistoryItem {
  const fromStatus = raw.from_status as { name?: string } | null | undefined;
  const toStatus = raw.to_status as { name?: string } | null | undefined;
  const changedBy = raw.changed_by as
    | { id?: string | number; full_name?: string; username?: string }
    | null
    | undefined;
  const comment = raw.comment != null && String(raw.comment).trim() ? String(raw.comment).trim() : '';
  const fromName = fromStatus?.name?.trim();
  const toName = toStatus?.name?.trim() ?? '';
  let description = '';
  if (fromName && toName) {
    description = `${fromName} → ${toName}`;
  } else if (toName) {
    description = toName;
  } else {
    description = 'Изменение статуса';
  }
  if (comment) {
    description = description ? `${description}. ${comment}` : comment;
  }
  const userName = changedBy?.full_name?.trim() || changedBy?.username?.trim() || 'Система';
  return {
    id: String(raw.id ?? ''),
    action: 'status_change',
    description,
    userId: changedBy?.id != null ? String(changedBy.id) : '',
    userName,
    createdAt: String(raw.created_at ?? ''),
  };
}

export async function fetchDefectHistory(id: string): Promise<DefectHistoryItem[]> {
  const rows = await apiClient.get<Record<string, unknown>[]>(API_ENDPOINTS.defects.history(id));
  if (!Array.isArray(rows)) {
    return [];
  }
  return rows.map(mapDefectHistoryFromApi);
}

export async function acceptDefect(id: string): Promise<Defect> {
  return apiClient.post<Defect>(API_ENDPOINTS.defects.accept(id));
}

export async function initiateDispute(id: string, reason: string): Promise<Defect> {
  return apiClient.post<Defect>(API_ENDPOINTS.defects.dispute(id), { reason });
}

export type DefectMediaFileType = 'IMAGE' | 'VIDEO' | 'DOCUMENT';

function getFileTypeFromFile(file: File): DefectMediaFileType {
  const mime = file.type || '';
  if (mime.startsWith('image/')) return 'IMAGE';
  if (mime.startsWith('video/')) return 'VIDEO';
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'heic', 'jfif'].includes(ext)) return 'IMAGE';
  if (['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(ext)) return 'VIDEO';
  return 'DOCUMENT';
}

export interface DefectMediaUploadResponse {
  id: string;
  file: string;
  file_type: DefectMediaFileType;
  file_size?: number;
}

export async function uploadDefectMedia(
  defectId: string,
  file: File,
  fileType: DefectMediaFileType
): Promise<DefectMediaUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('file_type', fileType);
  return apiClient.post<DefectMediaUploadResponse>(
    API_ENDPOINTS.defects.media(defectId),
    formData,
    {
      transformRequest: [
        (data, headers) => {
          if (data instanceof FormData) {
            delete (headers as Record<string, string>)['Content-Type'];
          }
          return data;
        },
      ],
    }
  );
}

export async function uploadDefectMediaFromFile(defectId: string, file: File): Promise<DefectMediaUploadResponse> {
  const fileType = getFileTypeFromFile(file);
  return uploadDefectMedia(defectId, file, fileType);
}

export async function submitResolution(id: string, data: SubmitResolutionDto): Promise<Defect> {
  return apiClient.post<Defect>(API_ENDPOINTS.defects.submitResolution(id), data);
}
