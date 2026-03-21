import {
  Calendar,
  UserPlus,
  Check,
  XCircle,
  Play,
  CheckCircle,
  Ban,
} from 'lucide-react';
import { Card } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/formatters';
import type { Inspection } from '../types';

interface InspectionTimelineProps {
  inspection: Inspection;
}

interface TimelineEvent {
  id: string;
  type: 'created' | 'invited' | 'confirmed' | 'declined' | 'started' | 'completed' | 'cancelled';
  title: string;
  description?: string;
  date: string;
  user?: string;
}

function getEventIcon(type: TimelineEvent['type']) {
  switch (type) {
    case 'created':
      return <Calendar className="h-4 w-4" />;
    case 'invited':
      return <UserPlus className="h-4 w-4" />;
    case 'confirmed':
      return <Check className="h-4 w-4" />;
    case 'declined':
      return <XCircle className="h-4 w-4" />;
    case 'started':
      return <Play className="h-4 w-4" />;
    case 'completed':
      return <CheckCircle className="h-4 w-4" />;
    case 'cancelled':
      return <Ban className="h-4 w-4" />;
  }
}

function getEventColor(type: TimelineEvent['type']) {
  switch (type) {
    case 'created':
      return 'bg-primary-100 text-primary-600 dark:bg-primary-900/50';
    case 'invited':
      return 'bg-secondary-100 text-secondary-600 dark:bg-secondary-800';
    case 'confirmed':
      return 'bg-success-100 text-success-600 dark:bg-success-900/50';
    case 'declined':
      return 'bg-danger-100 text-danger-600 dark:bg-danger-900/50';
    case 'started':
      return 'bg-warning-100 text-warning-600 dark:bg-warning-900/50';
    case 'completed':
      return 'bg-success-100 text-success-600 dark:bg-success-900/50';
    case 'cancelled':
      return 'bg-danger-100 text-danger-600 dark:bg-danger-900/50';
  }
}

function buildTimeline(inspection: Inspection): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  events.push({
    id: 'created',
    type: 'created',
    title: 'Осмотр создан',
    date: inspection.created_at,
    user: inspection.created_by.fullName,
  });

  inspection.participants.forEach((participant) => {
    events.push({
      id: `invited-${participant.id}`,
      type: 'invited',
      title: 'Приглашен участник',
      description: participant.user?.fullName || participant.contractor?.name,
      date: participant.invited_at,
    });

    if (participant.confirmed_at) {
      events.push({
        id: `confirmed-${participant.id}`,
        type: participant.confirmation_status === 'CONFIRMED' ? 'confirmed' : 'declined',
        title:
          participant.confirmation_status === 'CONFIRMED'
            ? 'Участие подтверждено'
            : 'Участие отклонено',
        description: participant.user?.fullName || participant.contractor?.name,
        date: participant.confirmed_at,
      });
    }
  });

  if (inspection.actual_start) {
    events.push({
      id: 'started',
      type: 'started',
      title: 'Осмотр начат',
      date: inspection.actual_start,
    });
  }

  if (inspection.actual_end) {
    events.push({
      id: 'completed',
      type: 'completed',
      title: 'Осмотр завершен',
      description: inspection.result_summary,
      date: inspection.actual_end,
      user: inspection.completed_by?.fullName,
    });
  }

  if (inspection.status.code === 'CANCELLED') {
    events.push({
      id: 'cancelled',
      type: 'cancelled',
      title: 'Осмотр отменен',
      date: inspection.updated_at,
    });
  }

  events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return events;
}

export function InspectionTimeline({ inspection }: InspectionTimelineProps) {
  const events = buildTimeline(inspection);

  return (
    <Card>
      <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">История осмотра</h3>

      <div className="relative">
        {events.map((event, index) => (
          <div key={event.id} className="relative pb-8 pl-8 last:pb-0">
            <div
              className={`absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full ${getEventColor(event.type)}`}
            >
              {getEventIcon(event.type)}
            </div>
            {index < events.length - 1 && (
              <div className="absolute bottom-0 left-[11px] top-6 w-0.5 bg-[rgb(var(--color-border))]" />
            )}

            <div className="pt-0.5">
              <p className="font-medium text-[rgb(var(--color-text))]">{event.title}</p>
              {event.description && (
                <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
                  {event.description}
                </p>
              )}
              <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">
                {formatDateTime(event.date)}
                {event.user && ` - ${event.user}`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
