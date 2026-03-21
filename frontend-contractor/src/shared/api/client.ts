import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import type { RequestConfig, RefreshTokenResponse } from './types';
import { API_ENDPOINTS } from './endpoints';

const ACCESS_TOKEN_KEY = 'contractor_access_token';
const REFRESH_TOKEN_KEY = 'contractor_refresh_token';
const LOGIN_PATH = '/login';

export interface ApiError extends Error {
  status?: number;
  details?: unknown;
  isNetworkError?: boolean;
  isServerError?: boolean;
}

type AuthFailureHandler = () => void;

class ApiClient {
  private instance: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];
  private onAuthFailure: AuthFailureHandler | null = null;

  constructor() {
    this.instance = axios.create({
      baseURL: '/api/v1',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  setAuthFailureHandler(handler: AuthFailureHandler): void {
    this.onAuthFailure = handler;
  }

  private setupInterceptors(): void {
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig & { skipAuth?: boolean }) => {
        if (!config.skipAuth) {
          const token = this.getAccessToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.instance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as RequestConfig & { _retry?: boolean };
        const status = error.response?.status;

        if (status === 401 && !originalRequest._retry && !originalRequest.skipAuth) {
          if (this.isRefreshing) {
            return new Promise((resolve) => {
              this.refreshSubscribers.push((token: string) => {
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(this.instance(originalRequest));
              });
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const newToken = await this.refreshToken();
            this.onRefreshSuccess(newToken);
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return this.instance(originalRequest);
          } catch (refreshError) {
            this.handleAuthFailure();
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        if (status === 403) {
          this.handleAuthFailure();
          return Promise.reject(this.handleError(error));
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  private async refreshToken(): Promise<string> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('Токен обновления отсутствует');
    }

    const response = await this.instance.post<RefreshTokenResponse>(
      API_ENDPOINTS.auth.refresh,
      { refreshToken },
      { skipAuth: true } as RequestConfig
    );

    const { accessToken, refreshToken: newRefreshToken } = response.data;
    this.setTokens(accessToken, newRefreshToken);
    return accessToken;
  }

  private onRefreshSuccess(token: string): void {
    this.refreshSubscribers.forEach((callback) => callback(token));
    this.refreshSubscribers = [];
  }

  private handleAuthFailure(): void {
    this.refreshSubscribers = [];
    this.clearTokens();
    if (this.onAuthFailure) {
      this.onAuthFailure();
    } else {
      window.location.replace(LOGIN_PATH);
    }
  }

  private handleError(error: AxiosError): ApiError {
    const status = error.response?.status;
    const isServerError = status !== undefined && status >= 500;
    const isNetworkError = !error.response && !!error.request;

    const createError = (message: string): ApiError => {
      const err = new Error(message) as ApiError;
      err.status = status;
      err.isNetworkError = isNetworkError;
      err.isServerError = isServerError;
      return err;
    };

    if (error.response) {
      const data = error.response.data as Record<string, unknown>;

      if (isServerError) {
        const err = createError('Внутренняя ошибка сервера. Попробуйте позже.');
        err.details = data;
        return err;
      }

      if (data?.message && typeof data.message === 'string') {
        return createError(data.message);
      }

      if (data?.detail) {
        const detail = data.detail;
        if (typeof detail === 'string') {
          return createError(detail);
        }
        if (Array.isArray(detail)) {
          const err = createError(detail.map((d) => (typeof d === 'object' ? d.msg || JSON.stringify(d) : d)).join(', '));
          err.details = detail;
          return err;
        }
      }

      const fieldErrors: string[] = [];
      for (const [key, value] of Object.entries(data)) {
        if (Array.isArray(value)) {
          fieldErrors.push(`${key}: ${value.join(', ')}`);
        } else if (typeof value === 'string') {
          fieldErrors.push(`${key}: ${value}`);
        }
      }
      if (fieldErrors.length > 0) {
        const err = createError(fieldErrors.join('; '));
        err.details = data;
        return err;
      }

      return createError('Ошибка сервера');
    }

    if (isNetworkError) {
      return createError('Ошибка сети. Проверьте подключение к интернету.');
    }

    return createError(error.message || 'Неизвестная ошибка');
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  clearTokens(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  async get<T>(url: string, config?: RequestConfig): Promise<T> {
    const response = await this.instance.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T> {
    const response = await this.instance.post<T>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T> {
    const response = await this.instance.put<T>(url, data, config);
    return response.data;
  }

  async patch<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T> {
    const response = await this.instance.patch<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: RequestConfig): Promise<T> {
    const response = await this.instance.delete<T>(url, config);
    return response.data;
  }

  async upload<T>(url: string, file: File, onProgress?: (progress: number) => void): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.instance.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return response.data;
  }

  async uploadMultiple<T>(
    url: string,
    files: File[],
    onProgress?: (progress: number) => void
  ): Promise<T> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await this.instance.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return response.data;
  }
}

export const apiClient = new ApiClient();
