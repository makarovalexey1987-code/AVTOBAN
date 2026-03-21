import { apiClient } from '@/shared/api';
import { timingLog } from '@/shared/lib/timing';
import type {
  InspectionObject,
  ObjectFilters,
  ObjectType,
  Contractor,
  ObjectContractor,
  ObjectChangeLog,
  CreateObjectDto,
  UpdateObjectDto,
  AddContractorDto,
  PaginatedResponse,
} from './types';

const BASE_URL = '/objects';
type ListResponse<T> = { results?: T[]; items?: T[]; count?: number } | T[];

export const objectsApi = {
  getObjects: async (
    filters: ObjectFilters = {},
    page = 1,
    pageSize = 20
  ): Promise<PaginatedResponse<InspectionObject>> => {
    const params = new URLSearchParams();
    params.append('page', String(page));
    params.append('page_size', String(pageSize));

    if (filters.search) params.append('search', filters.search);
    if (filters.object_type) params.append('object_type', String(filters.object_type));
    if (filters.is_active !== undefined) params.append('is_active', String(filters.is_active));
    if (filters.responsible_user) params.append('responsible_user', String(filters.responsible_user));
    if (filters.warranty_end_date_from) params.append('warranty_end_date_from', filters.warranty_end_date_from);
    if (filters.warranty_end_date_to) params.append('warranty_end_date_to', filters.warranty_end_date_to);
    if (filters.contractor) params.append('contractor', String(filters.contractor));

    const start = performance.now();
    timingLog('Objects API: запрос отправлен', { page, pageSize });

    const response = await apiClient.get<ListResponse<InspectionObject>>(`${BASE_URL}/?${params.toString()}`);

    const items = Array.isArray(response)
      ? response
      : Array.isArray(response.results)
        ? response.results
        : response.items ?? [];
    const total = Array.isArray(response) ? response.length : response.count ?? items.length;
    const durationMs = Math.round(performance.now() - start);
    timingLog('Objects API: ответ получен', { durationMs, count: total });
    const total_pages = pageSize > 0 ? Math.ceil(total / pageSize) : 0;

    return {
      items,
      total,
      page,
      page_size: pageSize,
      total_pages: total_pages || 1,
    };
  },

  getObject: async (id: number): Promise<InspectionObject> => {
    return apiClient.get<InspectionObject>(`${BASE_URL}/${id}`);
  },

  createObject: async (data: CreateObjectDto): Promise<InspectionObject> => {
    return apiClient.post<InspectionObject>(`${BASE_URL}/`, data);
  },

  updateObject: async (id: number, data: UpdateObjectDto): Promise<InspectionObject> => {
    return apiClient.patch<InspectionObject>(`${BASE_URL}/${id}`, data);
  },

  archiveObject: async (id: number): Promise<InspectionObject> => {
    return apiClient.post<InspectionObject>(`${BASE_URL}/${id}/archive`);
  },

  restoreObject: async (id: number): Promise<InspectionObject> => {
    return apiClient.post<InspectionObject>(`${BASE_URL}/${id}/restore`);
  },

  getObjectDefects: async (id: number, page = 1, pageSize = 20) => {
    const params = new URLSearchParams();
    params.append('page', String(page));
    params.append('page_size', String(pageSize));
    return apiClient.get(`${BASE_URL}/${id}/defects?${params.toString()}`);
  },

  getObjectHistory: async (id: number): Promise<ObjectChangeLog[]> => {
    return apiClient.get<ObjectChangeLog[]>(`${BASE_URL}/${id}/history`);
  },

  exportObject: async (id: number, format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${id}/export?format=${format}`, {
      responseType: 'blob',
    });
    return response;
  },

  getObjectContractors: async (id: number): Promise<ObjectContractor[]> => {
    return apiClient.get<ObjectContractor[]>(`${BASE_URL}/${id}/contractors`);
  },

  addObjectContractor: async (id: number, data: AddContractorDto): Promise<ObjectContractor> => {
    return apiClient.post<ObjectContractor>(`${BASE_URL}/${id}/contractors/add/`, data);
  },

  removeObjectContractor: async (objectId: number, contractorId: number): Promise<void> => {
    return apiClient.delete(`${BASE_URL}/${objectId}/contractors/${contractorId}`);
  },

  getObjectTypes: async (): Promise<ObjectType[]> => {
    const response = await apiClient.get<ListResponse<ObjectType>>(`${BASE_URL}/types/`);
    if (Array.isArray(response)) {
      return response;
    }
    return response.results ?? [];
  },

  getContractors: async (search?: string): Promise<Contractor[]> => {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    const response = await apiClient.get<ListResponse<Contractor>>(`${BASE_URL}/contractors/${params}`);
    if (Array.isArray(response)) {
      return response;
    }
    return response.results ?? [];
  },
};
