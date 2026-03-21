import { apiClient, API_ENDPOINTS } from '@/shared/api';
import type { LoginResponse } from '@/shared/api/types';
import type { LoginFormData } from './types';

export async function loginUser(data: LoginFormData): Promise<LoginResponse> {
  return apiClient.post<LoginResponse>(API_ENDPOINTS.auth.login, data, { skipAuth: true });
}

export async function logoutUser(): Promise<void> {
  return apiClient.post(API_ENDPOINTS.auth.logout);
}
