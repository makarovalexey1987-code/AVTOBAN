import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCircle,
  Clock,
  FileText,
  Info,
  Mail,
  MessageSquare,
  Scale,
  Search,
} from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui';
import { useMarkAsRead } from '../hooks';
import type { Notification } from '../types';

interface NotificationCardProps {
  notification: Notification;
  compact?: boolean;
  onClick?: () => void;
}

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  DEFECT_CREATED: FileText,
  DEFECT_ASSIGNED: Bell,
  DEFECT_STATUS_CHANGED: Info,
  DEFECT_DEADLINE_APPROACHING: Clock,
  DEFECT_OVERDUE: AlertTriangle,
  INSPECTION_SCHEDULED: Search,
  INSPECTION_CONFIRMED: CheckCircle,
  DISPUTE_OPENED: Scale,
  DISPUTE_RESOLVED: CheckCircle,
  MESSAGE_RECEIVED: MessageSquare,
  DEFAULT: Mail,
};

function getTypeIcon(code: string) {
  return typeIcons[code] || typeIcons.DEFAULT;
}

function getRelatedObjectUrl(type?: string, id?: number): string | null {
  if (!type || !id) return null;

  switch (type) {
    case 'defect':
      return `/defects/${id}`;
    case 'inspection':
      return `/inspections/${id}`;
    case 'dispute':
      return `/defects/${id}`;
    case 'object':
      return `/objects/${id}`;
    default:
      return null;
  }
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) return 'Только что';
  if (diffMinutes < 60) return `${diffMinutes} мин. назад`;
  if (diffHours < 24) return `${diffHours} ч. назад`;
  if (diffDays < 7) return `${diffDays} дн. назад`;

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  });
}

export function NotificationCard({ notification, compact = false, onClick }: NotificationCardProps) {
  const navigate = useNavigate();
  const markAsRead = useMarkAsRead();

  const typeCode = notification.notification_type?.code ?? '';
  const Icon = getTypeIcon(typeCode);
  const relatedUrl = getRelatedObjectUrl(
    notification.related_object_type,
    notification.related_object_id
  );

  const handleClick = () => {
    if (!notification.is_read) {
      markAsRead.mutate(notification.id);
    }

    if (relatedUrl) {
      navigate(relatedUrl);
    }

    onClick?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'group relative w-full overflow-hidden text-left transition-all duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400/35 focus-visible:ring-inset',
        'hover:bg-[rgba(var(--color-surface-soft),0.58)]',
        notification.is_read
          ? 'bg-transparent'
          : 'bg-[linear-gradient(90deg,rgba(59,130,246,0.14)_0%,rgba(37,99,235,0.08)_16%,transparent_56%)]',
        compact ? 'px-4 py-3 pl-5' : 'px-4 py-4 pl-5'
      )}
    >
      {!notification.is_read && (
        <span className="absolute inset-y-3 left-2 w-1 rounded-full bg-primary-400/90" aria-hidden="true" />
      )}

      <div className="flex gap-3">
        <div
          className={cn(
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1',
            notification.is_legally_significant
              ? 'bg-warning-100 text-warning-600 ring-warning-300/50 dark:bg-warning-900/50 dark:text-warning-400 dark:ring-warning-500/20'
              : notification.is_read
                ? 'bg-[rgba(var(--color-surface-soft),0.8)] text-[rgb(var(--color-text-secondary))] ring-[rgba(var(--color-border),0.34)]'
                : 'bg-primary-500/12 text-primary-200 ring-primary-400/20'
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p
              className={cn(
                'text-sm font-semibold leading-5',
                notification.is_read
                  ? 'text-[rgba(var(--color-text),0.82)]'
                  : 'text-[rgb(var(--color-text))]'
              )}
            >
              {notification.subject}
            </p>
            {!notification.is_read && (
              <span
                className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-primary-400 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]"
                aria-hidden="true"
              />
            )}
          </div>

          {!compact && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-[rgba(var(--color-text-secondary),0.96)]">
              {notification.body}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[rgba(var(--color-text-secondary),0.88)]">
              {formatTimeAgo(notification.created_at)}
            </span>

            {notification.is_legally_significant && (
              <Badge variant="warning" className="text-xs">
                Юридически значимое
              </Badge>
            )}

            {!notification.is_sent && (
              <Badge variant="danger" className="text-xs">
                Не доставлено
              </Badge>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
