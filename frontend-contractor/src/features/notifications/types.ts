export interface NotificationChannel {
  id: number;
  name: string;
  code: 'EMAIL' | 'IN_APP' | 'SMS';
}

export interface NotificationType {
  id: number;
  name: string;
  code: string;
  description?: string;
}

export interface Notification {
  id: number;
  notification_type?: NotificationType | null;
  notification_type_name?: string;
  channel?: NotificationChannel;
  channel_name?: string;
  subject: string;
  body: string;
  related_object_type?: string;
  related_object_id?: number;
  is_read: boolean;
  read_at?: string;
  is_sent: boolean;
  sent_at?: string;
  is_legally_significant: boolean;
  created_at: string;
}

export interface NotificationSettings {
  email_enabled: boolean;
  in_app_enabled: boolean;
  email_digest: 'INSTANT' | 'DAILY' | 'WEEKLY' | 'NONE';
  quiet_hours_start?: string;
  quiet_hours_end?: string;
}

export interface NotificationFilters {
  is_read?: boolean;
  notification_type?: string;
  date_from?: string;
  date_to?: string;
  related_object_type?: string;
  related_object_id?: string;
}

export interface Reminder {
  id: number;
  defect?: number | string | null;
  inspection?: number | string | null;
  reminder_type: string;
  reminder_type_display: string;
  scheduled_at: string;
  sent_at?: string | null;
  is_sent: boolean;
}

export interface ReminderFilters {
  defect?: string;
  inspection?: string;
  is_sent?: boolean;
  reminder_type?: string;
  ordering?: string;
}

export interface NotificationDeliveryAttempt {
  id: number;
  notification_id: number;
  channel: NotificationChannel;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
  attempted_at: string;
  error_message?: string;
}

export interface NotificationHistory {
  notification: Notification;
  delivery_attempts: NotificationDeliveryAttempt[];
}

export interface UnreadCountResponse {
  count: number;
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
}
