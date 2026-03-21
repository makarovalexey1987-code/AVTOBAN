import { useQueries } from '@tanstack/react-query';
import { formatDateTime } from '@/shared/lib/formatters';
import { getContrastTextColor } from '@/shared/lib/getContrastColor';
import { Spinner } from '@/shared/ui';
import { getDefectHistory } from '../api';
import { getDefectNotifications, getDefectReminders } from '@/features/notifications/api';
import type { StatusHistory } from '../types';
import type { Notification, Reminder } from '@/features/notifications/types';

interface DefectTimelineProps {
  defectId: string;
}

type TimelineEventType = 'status' | 'notification' | 'reminder';

interface TimelineEvent {
  type: TimelineEventType;
  timestamp: string;
  key: string;
  data: StatusHistory | Notification | Reminder;
}

function buildTimelineEvents(
  history: StatusHistory[],
  notifications: Notification[],
  reminders: Reminder[]
): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  history.forEach((item) => {
    events.push({
      type: 'status',
      timestamp: item.created_at,
      key: `status-${item.id}`,
      data: item,
    });
  });

  notifications.forEach((item) => {
    events.push({
      type: 'notification',
      timestamp: item.created_at,
      key: `notification-${item.id}`,
      data: item,
    });
  });

  reminders.forEach((item) => {
    const timestamp = item.is_sent && item.sent_at ? item.sent_at : item.scheduled_at;
    events.push({
      type: 'reminder',
      timestamp,
      key: `reminder-${item.id}`,
      data: item,
    });
  });

  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return events;
}

function StatusEventItem({ item }: { item: StatusHistory }) {
  const actorLabel =
    item.changed_by?.full_name?.trim() ||
    item.changed_by?.username?.trim() ||
    'Система';

  return (
    <div className="relative pb-8 pl-8">
      <div className="absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]">
        <div
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: item.to_status.color }}
        />
      </div>
      <div className="absolute bottom-0 left-[11px] top-6 w-0.5 bg-[rgb(var(--color-border))]" />

      <div className="pt-0.5">
        <span className="text-xs font-medium text-[rgb(var(--color-text-secondary))]">
          Статус
        </span>
        <div className="mt-1 flex items-center gap-2">
          {item.from_status && (
            <>
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: `${item.from_status.color}20`,
                  color: getContrastTextColor(item.from_status.color),
                }}
              >
                {item.from_status.name}
              </span>
              <span className="text-[rgb(var(--color-text-secondary))]">-&gt;</span>
            </>
          )}
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: `${item.to_status.color}20`,
              color: getContrastTextColor(item.to_status.color),
            }}
          >
            {item.to_status.name}
          </span>
        </div>

        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
          {actorLabel} - {formatDateTime(item.created_at)}
        </p>

        {item.comment && (
          <p className="mt-2 rounded-lg bg-[rgb(var(--color-surface-soft))]/70 p-3 text-sm text-[rgb(var(--color-text))]">
            {item.comment}
          </p>
        )}
      </div>
    </div>
  );
}

function NotificationEventItem({ item }: { item: Notification }) {
  const channelName = item.channel?.name ?? item.channel_name ?? '';
  const typeName = item.notification_type?.name ?? item.notification_type_name ?? '';

  return (
    <div className="relative pb-8 pl-8">
      <div className="absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]">
        <span className="text-xs text-[rgb(var(--color-text-secondary))]">!</span>
      </div>
      <div className="absolute bottom-0 left-[11px] top-6 w-0.5 bg-[rgb(var(--color-border))]" />

      <div className="pt-0.5">
        <span className="text-xs font-medium text-[rgb(var(--color-text-secondary))]">
          Уведомление
        </span>
        {typeName && (
          <p className="mt-0.5 text-sm font-medium text-[rgb(var(--color-text))]">
            {typeName}
            {channelName && ` (${channelName})`}
          </p>
        )}
        {item.subject && (
          <p className="mt-0.5 text-sm text-[rgb(var(--color-text))]">{item.subject}</p>
        )}
        {item.body && (
          <p className="mt-1 line-clamp-2 text-sm text-[rgb(var(--color-text-secondary))]">
            {item.body}
          </p>
        )}
        <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">
          {formatDateTime(item.created_at)}
          {item.is_sent && ' - отправлено'}
          {item.is_read && ' - прочитано'}
        </p>
      </div>
    </div>
  );
}

function ReminderEventItem({ item }: { item: Reminder }) {
  const timeLabel = item.is_sent && item.sent_at
    ? `Отправлено: ${formatDateTime(item.sent_at)}`
    : `Запланировано: ${formatDateTime(item.scheduled_at)}`;

  return (
    <div className="relative pb-8 pl-8">
      <div className="absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]">
        <span className="text-xs text-[rgb(var(--color-text-secondary))]">@</span>
      </div>
      <div className="absolute bottom-0 left-[11px] top-6 w-0.5 bg-[rgb(var(--color-border))]" />

      <div className="pt-0.5">
        <span className="text-xs font-medium text-[rgb(var(--color-text-secondary))]">
          Напоминание / эскалация
        </span>
        <p className="mt-0.5 text-sm font-medium text-[rgb(var(--color-text))]">
          {item.reminder_type_display}
        </p>
        <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">
          {timeLabel}
        </p>
      </div>
    </div>
  );
}

function TimelineEventItem({ event }: { event: TimelineEvent }) {
  switch (event.type) {
    case 'status':
      return <StatusEventItem item={event.data as StatusHistory} />;
    case 'notification':
      return <NotificationEventItem item={event.data as Notification} />;
    case 'reminder':
      return <ReminderEventItem item={event.data as Reminder} />;
    default:
      return null;
  }
}

export function DefectTimeline({ defectId }: DefectTimelineProps) {
  const [historyQuery, notificationsQuery, remindersQuery] = useQueries({
    queries: [
      {
        queryKey: ['defect-history', defectId],
        queryFn: () => getDefectHistory(defectId),
        enabled: !!defectId,
      },
      {
        queryKey: ['defect-notifications', defectId],
        queryFn: () => getDefectNotifications(defectId),
        enabled: !!defectId,
      },
      {
        queryKey: ['defect-reminders', defectId],
        queryFn: () => getDefectReminders(defectId),
        enabled: !!defectId,
      },
    ],
  });

  const isLoading = historyQuery.isLoading || notificationsQuery.isLoading || remindersQuery.isLoading;
  const isError = historyQuery.isError || notificationsQuery.isError || remindersQuery.isError;
  const history = historyQuery.data ?? [];
  const notifications = notificationsQuery.data?.results ?? [];
  const reminders = remindersQuery.data?.results ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-danger-200 bg-danger-50 p-4 text-danger-700 dark:border-danger-800 dark:bg-danger-900/20 dark:text-danger-400">
        Ошибка загрузки истории
      </div>
    );
  }

  const events = buildTimelineEvents(history, notifications, reminders);

  if (events.length === 0) {
    return (
      <p className="text-center text-[rgb(var(--color-text-secondary))]">
        История изменений пуста
      </p>
    );
  }

  return (
    <div className="relative">
      {events.map((event) => (
        <TimelineEventItem key={event.key} event={event} />
      ))}
    </div>
  );
}
