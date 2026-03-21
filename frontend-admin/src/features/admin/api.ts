import { apiClient } from '@/shared/api';
import { API_ENDPOINTS } from '@/shared/api/endpoints';
import type {
  AdminUser,
  AuditLog,
  AuditLogFilters,
  CreateUserData,
  DeadlineConfig,
  DictionaryItem,
  DictionaryType,
  ExportFilters,
  ExportJob,
  ImportJob,
  PaginatedResponse,
  Role,
  StatusTransition,
  SystemSetting,
  UpdateUserData,
  UserFilters,
} from './types';

const ADMIN_BASE = '/admin';

/** Соответствие UI ↔ DRF (`ExportJob.ExportType`). */
const EXPORT_TYPE_TO_API = {
  objects: 'OBJECTS',
  defects: 'DEFECTS',
  inspections: 'INSPECTIONS',
  users: 'USERS',
  'audit-logs': 'AUDIT',
} as const;

const EXPORT_TYPE_FROM_API: Record<string, ExportJob['export_type']> = {
  OBJECTS: 'objects',
  DEFECTS: 'defects',
  INSPECTIONS: 'inspections',
  CONTRACTORS: 'contractors',
  USERS: 'users',
  AUDIT: 'audit-logs',
};

const EXPORT_FORMAT_TO_API = { xlsx: 'XLSX', csv: 'CSV' } as const;

const EXPORT_FORMAT_FROM_API: Record<string, ExportJob['format']> = {
  XLSX: 'xlsx',
  CSV: 'csv',
};

const EXPORT_STATUS_FROM_API: Record<string, ExportJob['status']> = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

function normalizeExportJob(raw: Record<string, unknown>): ExportJob {
  const exportType = String(raw.export_type ?? '');
  const format = String(raw.format ?? '');
  const status = String(raw.status ?? '');
  return {
    id: String(raw.id),
    code: String(raw.code ?? ''),
    export_type: EXPORT_TYPE_FROM_API[exportType] ?? 'objects',
    format: EXPORT_FORMAT_FROM_API[format] ?? 'xlsx',
    status: EXPORT_STATUS_FROM_API[status] ?? 'failed',
    file: raw.file != null ? String(raw.file) : undefined,
    file_size: typeof raw.file_size === 'number' ? raw.file_size : undefined,
    created_at: String(raw.created_at ?? ''),
    completed_at: raw.completed_at != null ? String(raw.completed_at) : undefined,
  };
}

/** DRF по умолчанию отдаёт { count, results }; часть list-эндпоинтов админки отключает пагинацию и возвращает массив. */
function asUnpaginatedList<T>(data: T[] | PaginatedResponse<T>): T[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object' && Array.isArray((data as PaginatedResponse<T>).results)) {
    return (data as PaginatedResponse<T>).results;
  }
  return [];
}

export async function getUsers(
  filters?: UserFilters,
  page = 1
): Promise<PaginatedResponse<AdminUser>> {
  const params = new URLSearchParams();
  params.append('page', String(page));

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
  }

  return apiClient.get<PaginatedResponse<AdminUser>>(
    `${ADMIN_BASE}/users?${params.toString()}`
  );
}

export async function getUser(id: number): Promise<AdminUser> {
  return apiClient.get<AdminUser>(`${ADMIN_BASE}/users/${id}`);
}

export async function createUser(data: CreateUserData): Promise<AdminUser> {
  return apiClient.post<AdminUser>(`${ADMIN_BASE}/users`, data);
}

export async function updateUser(id: number, data: UpdateUserData): Promise<AdminUser> {
  return apiClient.patch<AdminUser>(`${ADMIN_BASE}/users/${id}`, data);
}

export async function activateUser(id: number): Promise<AdminUser> {
  return apiClient.post<AdminUser>(`${ADMIN_BASE}/users/${id}/activate`);
}

export async function deactivateUser(id: number): Promise<AdminUser> {
  return apiClient.post<AdminUser>(`${ADMIN_BASE}/users/${id}/deactivate`);
}

export async function resetPassword(id: number): Promise<{ message: string }> {
  return apiClient.post<{ message: string }>(`${ADMIN_BASE}/users/${id}/reset-password`);
}

export async function getUserRoles(id: number): Promise<Role[]> {
  return apiClient.get<Role[]>(`${ADMIN_BASE}/users/${id}/roles`);
}

export async function assignRole(userId: number, roleId: number): Promise<AdminUser> {
  return apiClient.post<AdminUser>(`${ADMIN_BASE}/users/${userId}/roles`, { role_id: roleId });
}

export async function revokeRole(userId: number, roleId: number): Promise<AdminUser> {
  return apiClient.delete<AdminUser>(`${ADMIN_BASE}/users/${userId}/roles/${roleId}`);
}

export async function getRoles(): Promise<Role[]> {
  const data = await apiClient.get<Role[] | PaginatedResponse<Role>>(`${ADMIN_BASE}/roles`);
  return asUnpaginatedList(data);
}

export async function getDictionary(type: DictionaryType): Promise<DictionaryItem[]> {
  return apiClient.get<DictionaryItem[]>(`${ADMIN_BASE}/dictionaries/${type}/`);
}

export async function createDictionaryItem(
  type: DictionaryType,
  data: Omit<DictionaryItem, 'id'>
): Promise<DictionaryItem> {
  return apiClient.post<DictionaryItem>(`${ADMIN_BASE}/dictionaries/${type}/`, data);
}

export async function updateDictionaryItem(
  type: DictionaryType,
  id: number,
  data: Partial<DictionaryItem>
): Promise<DictionaryItem> {
  return apiClient.patch<DictionaryItem>(`${ADMIN_BASE}/dictionaries/${type}/${id}/`, data);
}

export async function deleteDictionaryItem(type: DictionaryType, id: number): Promise<void> {
  return apiClient.delete(`${ADMIN_BASE}/dictionaries/${type}/${id}/`);
}

export async function getStatusTransitions(): Promise<StatusTransition[]> {
  return apiClient.get<StatusTransition[]>(`${ADMIN_BASE}/status-transitions`);
}

export async function updateStatusTransition(
  id: number,
  data: Partial<StatusTransition>
): Promise<StatusTransition> {
  return apiClient.patch<StatusTransition>(`${ADMIN_BASE}/status-transitions/${id}`, data);
}

export async function getDeadlineConfigs(): Promise<DeadlineConfig[]> {
  const data = await apiClient.get<DeadlineConfig[] | PaginatedResponse<DeadlineConfig>>(
    API_ENDPOINTS.admin.deadlines
  );
  return asUnpaginatedList(data);
}

export async function updateDeadlineConfig(
  id: string,
  data: Partial<DeadlineConfig>
): Promise<DeadlineConfig> {
  return apiClient.patch<DeadlineConfig>(`${API_ENDPOINTS.admin.deadlines}${id}/`, data);
}

export async function getAuditLogs(
  filters?: AuditLogFilters,
  page = 1
): Promise<PaginatedResponse<AuditLog>> {
  const params = new URLSearchParams();
  params.append('page', String(page));

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
  }

  return apiClient.get<PaginatedResponse<AuditLog>>(
    `${ADMIN_BASE}/audit-logs?${params.toString()}`
  );
}

export async function getEntityHistory(
  entityType: string,
  entityId: number
): Promise<AuditLog[]> {
  return apiClient.get<AuditLog[]>(
    `${ADMIN_BASE}/audit-logs/entity/${entityType}/${entityId}`
  );
}

export async function createImportJob(
  file: File,
  importType: string,
  onProgress?: (progress: number) => void
): Promise<ImportJob> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('import_type', importType);

  return apiClient.post<ImportJob>(`${ADMIN_BASE}/imports`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    },
  });
}

export async function getImportJobs(page = 1): Promise<PaginatedResponse<ImportJob>> {
  return apiClient.get<PaginatedResponse<ImportJob>>(
    `${ADMIN_BASE}/imports?page=${page}`
  );
}

export async function getImportJob(id: number): Promise<ImportJob> {
  return apiClient.get<ImportJob>(`${ADMIN_BASE}/imports/${id}`);
}

export async function getImportTemplate(type: string): Promise<Blob> {
  return apiClient.get<Blob>(`${ADMIN_BASE}/imports/template/${type}`, {
    responseType: 'blob',
  });
}

export async function createExportJob(
  exportType: keyof typeof EXPORT_TYPE_TO_API,
  filters: ExportFilters,
  format: keyof typeof EXPORT_FORMAT_TO_API
): Promise<ExportJob> {
  const raw = await apiClient.post<Record<string, unknown>>(`${ADMIN_BASE}/export/`, {
    export_type: EXPORT_TYPE_TO_API[exportType],
    filters,
    format: EXPORT_FORMAT_TO_API[format],
  });
  return normalizeExportJob(raw);
}

export async function getExportJobs(page = 1): Promise<PaginatedResponse<ExportJob>> {
  const data = await apiClient.get<PaginatedResponse<Record<string, unknown>>>(
    `${ADMIN_BASE}/export/?page=${page}`
  );
  return {
    ...data,
    results: data.results.map((row) => normalizeExportJob(row)),
  };
}

export async function downloadExport(id: string): Promise<Blob> {
  return apiClient.get<Blob>(`${ADMIN_BASE}/export/${id}/download/`, {
    responseType: 'blob',
  });
}

export async function getSystemSettings(): Promise<SystemSetting[]> {
  const data = await apiClient.get<SystemSetting[] | PaginatedResponse<SystemSetting>>(
    `${ADMIN_BASE}/settings`
  );
  return asUnpaginatedList(data);
}

export async function updateSystemSetting(
  key: string,
  value: unknown
): Promise<SystemSetting> {
  return apiClient.patch<SystemSetting>(`${ADMIN_BASE}/settings/${key}`, { value });
}

export async function getAdminStats(): Promise<{
  total_users: number;
  active_users: number;
  new_users_today: number;
  pending_imports: number;
  recent_actions: AuditLog[];
}> {
  return apiClient.get(`${ADMIN_BASE}/stats`);
}
