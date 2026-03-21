import { apiClient } from '@/shared/api';
import type {
  Inspection,
  InspectionFilters,
  CreateInspectionData,
  UpdateInspectionData,
  InviteParticipantData,
  InspectionStatus,
  InspectionAct,
  InspectionDefect,
  PaginatedResponse,
  MediaFileType,
  InspectionMediaItem,
  InspectionMediaInspectionItem,
} from './types';

const INSPECTIONS_BASE = '/inspections';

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

/** Формат ответа API списка осмотров (InspectionListSerializer) */
interface InspectionListItem {
  id: number;
  code: string;
  title: string;
  object_code?: string;
  object_name?: string;
  object?: { id: number; name: string; address: string };
  status_name?: string;
  status_color?: string;
  status?: { id: number; name: string; code: string; color: string };
  planned_date: string;
  planned_time?: string;
  actual_end?: string;
  location?: string;
  created_by_name?: string;
  participants_count?: number;
  participants?: Array<{ confirmation_status: string }>;
  defects_count?: number;
  defects?: unknown[];
  created_at: string;
}

function isListFormat(item: InspectionListItem): boolean {
  return (
    (item.object_name !== undefined || item.object_code !== undefined) &&
    (item.status_name !== undefined || item.status_color !== undefined) &&
    item.object === undefined
  );
}

function mapListItemToInspection(item: InspectionListItem): Inspection {
  if (!isListFormat(item)) {
    return item as unknown as Inspection;
  }
  const totalParticipants = item.participants_count ?? 0;
  const participants = Array.isArray(item.participants)
    ? item.participants
    : Array.from({ length: totalParticipants }, (_, i) => ({
        id: i,
        role: 'OBSERVER' as const,
        confirmation_status: 'PENDING' as const,
        invited_at: '',
      }));
  return {
    ...item,
    inspection_type: (item as { inspection_type?: string }).inspection_type ?? 'PLANNED',
    object: item.object ?? {
      id: 0,
      name: item.object_name ?? '',
      address: '',
    },
    status: item.status ?? {
      id: 0,
      name: item.status_name ?? '',
      code: '',
      color: item.status_color ?? '#6B7280',
    },
    participants,
    defects: item.defects ?? [],
    created_by: item.created_by_name
      ? ({ id: 0, email: '', first_name: item.created_by_name, last_name: '' } as unknown as Inspection['created_by'])
      : ({} as Inspection['created_by']),
    media: [],
    updated_at: item.created_at,
  } as unknown as Inspection;
}

export async function getInspections(
  filters?: InspectionFilters,
  page?: number
): Promise<PaginatedResponse<Inspection>> {
  const params = new URLSearchParams();

  if (page != null && page > 1) {
    params.append('page', String(page));
  }

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
  }

  const queryString = params.toString();
  const url = queryString ? `${INSPECTIONS_BASE}/?${queryString}` : `${INSPECTIONS_BASE}/`;

  const response = await apiClient.get<PaginatedResponse<InspectionListItem>>(url);
  const results = (response.results ?? []).map(mapListItemToInspection);
  return { ...response, results };
}

export async function getInspection(id: number | string): Promise<Inspection> {
  return apiClient.get<Inspection>(`${INSPECTIONS_BASE}/${id}/`);
}

export async function createInspection(data: CreateInspectionData): Promise<Inspection> {
  return apiClient.post<Inspection>(`${INSPECTIONS_BASE}/`, data);
}

export async function updateInspection(
  id: number,
  data: UpdateInspectionData
): Promise<Inspection> {
  return apiClient.patch<Inspection>(`${INSPECTIONS_BASE}/${id}/`, data);
}

export async function cancelInspection(id: number, reason: string): Promise<Inspection> {
  return apiClient.post<Inspection>(`${INSPECTIONS_BASE}/${id}/cancel/`, { reason });
}

export async function inviteParticipant(
  id: number,
  data: InviteParticipantData
): Promise<Inspection> {
  return apiClient.post<Inspection>(`${INSPECTIONS_BASE}/${id}/invite/`, data);
}

export interface InviteOptions {
  users: Array<{ id: number; fullName: string }>;
  contractors: Array<{ id: number; name: string }>;
}

export async function getInspectionInviteOptions(
  inspectionId: number | string
): Promise<InviteOptions> {
  return apiClient.get<InviteOptions>(
    `${INSPECTIONS_BASE}/${inspectionId}/invite-options/`
  );
}

export async function removeParticipant(
  inspectionId: number,
  participantId: number
): Promise<void> {
  return apiClient.delete(`${INSPECTIONS_BASE}/${inspectionId}/participants/${participantId}/`);
}

export async function confirmParticipation(id: number): Promise<Inspection> {
  return apiClient.post<Inspection>(`${INSPECTIONS_BASE}/${id}/confirm/`);
}

export async function declineParticipation(id: number, reason: string): Promise<Inspection> {
  return apiClient.post<Inspection>(`${INSPECTIONS_BASE}/${id}/decline/`, { reason });
}

export async function startInspection(id: number): Promise<Inspection> {
  return apiClient.post<Inspection>(`${INSPECTIONS_BASE}/${id}/start/`);
}

export async function completeInspection(
  id: number,
  result_summary: string
): Promise<Inspection> {
  return apiClient.post<Inspection>(`${INSPECTIONS_BASE}/${id}/complete/`, { result_summary });
}

export async function addDefect(
  id: number,
  defectId: string,
  notes?: string
): Promise<InspectionDefect> {
  return apiClient.post<InspectionDefect>(`${INSPECTIONS_BASE}/${id}/defects/`, {
    defect_id: defectId,
    notes,
  });
}

export async function removeDefect(
  inspectionId: number,
  defectId: string
): Promise<void> {
  return apiClient.delete(`${INSPECTIONS_BASE}/${inspectionId}/defects/`, {
    data: { defect_id: defectId },
  });
}

export function inferFileTypeFromMime(mime: string): MediaFileType {
  const m = (mime || '').toLowerCase();
  if (m.startsWith('image/')) return 'IMAGE';
  if (m.startsWith('video/')) return 'VIDEO';
  return 'DOCUMENT';
}

function defaultStorageForSource(source: 'inspection' | 'defect'): string {
  return source === 'defect' ? 'defect' : 'inspection';
}

export function normalizeInspectionMediaItem(raw: Record<string, unknown>): InspectionMediaItem {
  const id = String(raw.id ?? '');
  const file = String(raw.file ?? '');
  const file_type = (raw.file_type as MediaFileType) ?? 'DOCUMENT';
  const thumbnail =
    raw.thumbnail != null && raw.thumbnail !== '' ? String(raw.thumbnail) : undefined;
  const description =
    raw.description != null && String(raw.description).length > 0
      ? String(raw.description)
      : undefined;
  const uploaded_at = String(raw.uploaded_at ?? '');
  const file_size = typeof raw.file_size === 'number' ? raw.file_size : undefined;
  const file_type_display =
    raw.file_type_display != null ? String(raw.file_type_display) : undefined;

  const isDefect =
    raw.source === 'defect' ||
    (raw.defect_id != null && String(raw.defect_id).trim().length > 0);

  const storage =
    typeof raw.storage === 'string' && raw.storage.trim().length > 0
      ? raw.storage
      : defaultStorageForSource(isDefect ? 'defect' : 'inspection');

  if (isDefect) {
    return {
      source: 'defect',
      id,
      file,
      file_type,
      file_size,
      file_type_display,
      thumbnail: thumbnail ?? null,
      description,
      uploaded_at,
      storage,
      defect_id: String(raw.defect_id ?? ''),
      defect_code: raw.defect_code != null ? String(raw.defect_code) : undefined,
      defect_title: raw.defect_title != null ? String(raw.defect_title) : undefined,
    };
  }

  return {
    source: 'inspection',
    id,
    file,
    file_type,
    file_size,
    file_type_display,
    thumbnail: thumbnail ?? null,
    description,
    uploaded_at,
    storage,
  };
}

export async function getInspectionMedia(
  inspectionId: number | string
): Promise<InspectionMediaItem[]> {
  const payload = await apiClient.get<unknown>(`${INSPECTIONS_BASE}/${inspectionId}/media/`);
  const list = Array.isArray(payload) ? payload : [];
  return list.map((row) =>
    normalizeInspectionMediaItem(row as Record<string, unknown>)
  );
}

export async function uploadInspectionMediaFile(
  inspectionId: number | string,
  file: File,
  options?: {
    description?: string;
    onProgress?: (progress: number) => void;
  }
): Promise<InspectionMediaInspectionItem> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('file_type', inferFileTypeFromMime(file.type || 'application/octet-stream'));
  if (options?.description) {
    formData.append('description', options.description);
  }

  const data = await apiClient.post<Record<string, unknown>>(
    `${INSPECTIONS_BASE}/${inspectionId}/media/`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (options?.onProgress && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          options.onProgress(progress);
        }
      },
    }
  );
  return normalizeInspectionMediaItem(data) as InspectionMediaInspectionItem;
}

export async function uploadMedia(
  id: number | string,
  files: File[],
  onProgress?: (progress: number) => void
): Promise<InspectionMediaInspectionItem[]> {
  if (files.length === 0) return [];
  return Promise.all(
    files.map((file, index) =>
      uploadInspectionMediaFile(id, file, {
        onProgress: (p) => {
          if (!onProgress) return;
          const base = (index / files.length) * 100;
          onProgress(Math.round(base + p / files.length));
        },
      })
    )
  );
}

export async function deleteMedia(
  inspectionId: number | string,
  mediaId: string
): Promise<void> {
  return apiClient.delete(`${INSPECTIONS_BASE}/${inspectionId}/media/${mediaId}/`);
}

export async function generateAct(id: number | string): Promise<InspectionAct> {
  return apiClient.post<InspectionAct>(`${INSPECTIONS_BASE}/${id}/act/`);
}

export async function downloadAct(id: number | string): Promise<Blob> {
  return apiClient.get<Blob>(`${INSPECTIONS_BASE}/${id}/act/download/`, {
    responseType: 'blob',
  });
}

export async function getInspectionStatuses(): Promise<InspectionStatus[]> {
  const response = await apiClient.get<ListResponse<InspectionStatus>>('/inspections/statuses/');
  return unwrapList(response);
}
