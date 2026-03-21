import { apiClient } from '@/shared/api';
import type {
  Notification,
  NotificationFilters,
  NotificationSettings,
  NotificationHistory,
  UnreadCountResponse,
  PaginatedResponse,
  Reminder,
} from './types';

const NOTIFICATIONS_BASE = '/notifications';
const REMINDERS_BASE = '/notifications/reminders';

export async function getNotifications(
  filters?: NotificationFilters,
  page: number = 1
): Promise<PaginatedResponse<Notification>> {
  const params = new URLSearchParams();

  params.append('page', String(page));

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
  }

  const queryString = params.toString();
  const url = queryString ? `${NOTIFICATIONS_BASE}?${queryString}` : NOTIFICATIONS_BASE;

  return apiClient.get<PaginatedResponse<Notification>>(url);
}

export async function getNotification(id: number): Promise<Notification> {
  return apiClient.get<Notification>(`${NOTIFICATIONS_BASE}/${id}`);
}

export async function markAsRead(id: number): Promise<Notification> {
  return apiClient.post<Notification>(`${NOTIFICATIONS_BASE}/${id}/read/`);
}

export async function markAllAsRead(): Promise<void> {
  return apiClient.post(`${NOTIFICATIONS_BASE}/read-all/`);
}

export async function getUnreadCount(): Promise<UnreadCountResponse> {
  return apiClient.get<UnreadCountResponse>(`${NOTIFICATIONS_BASE}/unread-count`);
}

export async function retryDelivery(id: number): Promise<Notification> {
  return apiClient.post<Notification>(`${NOTIFICATIONS_BASE}/${id}/retry`);
}

export async function getSettings(): Promise<NotificationSettings> {
  return apiClient.get<NotificationSettings>(`${NOTIFICATIONS_BASE}/settings`);
}

export async function updateSettings(
  data: Partial<NotificationSettings>
): Promise<NotificationSettings> {
  return apiClient.patch<NotificationSettings>(`${NOTIFICATIONS_BASE}/settings`, data);
}

export async function getNotificationHistory(id: number): Promise<NotificationHistory> {
  return apiClient.get<NotificationHistory>(`${NOTIFICATIONS_BASE}/${id}/history`);
}

export async function getDefectNotifications(defectId: string): Promise<PaginatedResponse<Notification>> {
  const params = new URLSearchParams({
    related_object_type: 'defects.defect',
    related_object_id: defectId,
    page_size: '100',
  });
  return apiClient.get<PaginatedResponse<Notification>>(`${NOTIFICATIONS_BASE}/?${params.toString()}`);
}

export async function getDefectReminders(defectId: string): Promise<PaginatedResponse<Reminder>> {
  const params = new URLSearchParams({
    defect: defectId,
    ordering: '-scheduled_at',
    page_size: '100',
  });
  return apiClient.get<PaginatedResponse<Reminder>>(`${REMINDERS_BASE}/?${params.toString()}`);
}
