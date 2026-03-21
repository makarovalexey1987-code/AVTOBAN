import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Building2, Users } from 'lucide-react';
import { Card } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { formatDate, formatTime } from '@/shared/lib/formatters';
import type { Inspection } from '../types';
import { InspectionStatusBadge } from './InspectionStatusBadge';

interface InspectionCardProps {
  inspection: Inspection;
  className?: string;
  compact?: boolean;
  rowNumber?: number;
}

function isToday(dateStr: string): boolean {
  const date = new Date(dateStr);
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function isPast(dateStr: string): boolean {
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

function getConfirmedCount(inspection: Inspection): number {
  const participants = inspection.participants ?? [];
  return participants.filter((p) => p.confirmation_status === 'CONFIRMED').length;
}

export function InspectionCard({ inspection, className, compact = false, rowNumber }: InspectionCardProps) {
  const plannedDate = inspection.planned_date ?? '';
  const today = isToday(plannedDate);
  const past = isPast(plannedDate) && !inspection.actual_end;
  const participants = inspection.participants ?? [];
  const confirmedCount = getConfirmedCount(inspection);
  const totalParticipants = participants.length;
  const objectName = inspection.object?.name ?? '';
  const defects = inspection.defects ?? [];

  if (compact) {
    return (
      <Link to={`/inspections/${inspection.id}`}>
        <div
          className={cn(
            'flex items-center gap-4 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/50 px-4 py-3 transition-all hover:bg-[rgb(var(--color-surface))]',
            today && 'border-l-4 border-l-primary-500',
            past && 'border-l-4 border-l-warning-500',
            className
          )}
        >
          {rowNumber != null && (
            <span className="w-10 shrink-0 text-right text-sm text-[rgb(var(--color-text-secondary))]">
              {rowNumber}
            </span>
          )}

          <span className="w-28 shrink-0 text-sm font-medium text-[rgb(var(--color-text-secondary))]">
            {inspection.code}
          </span>

          <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-[rgb(var(--color-text))]">
            {inspection.title}
          </h3>

          <span className="hidden w-40 shrink-0 truncate text-sm text-[rgb(var(--color-text-secondary))] sm:block">
            {objectName}
          </span>

          <span className="hidden w-28 shrink-0 lg:block">
            {inspection.status ? (
              <InspectionStatusBadge status={inspection.status} />
            ) : (
              <span className="text-[rgb(var(--color-text-secondary))]">—</span>
            )}
          </span>

          <span className="hidden w-24 shrink-0 text-right text-sm lg:block">
            {today ? (
              <span className="font-medium text-primary-600">Сегодня</span>
            ) : (
              <span className="text-[rgb(var(--color-text-secondary))]">
                {formatDate(plannedDate)}
              </span>
            )}
          </span>

          <span className="hidden w-16 shrink-0 text-right text-sm text-[rgb(var(--color-text-secondary))] lg:block">
            {inspection.planned_time ? formatTime(inspection.planned_time) : '—'}
          </span>

          <div className="hidden w-16 shrink-0 items-center gap-1 text-sm text-[rgb(var(--color-text-secondary))] xl:flex">
            <Users className="h-4 w-4" />
            <span>
              {confirmedCount}/{totalParticipants}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/inspections/${inspection.id}`}>
      <Card
        className={cn(
          'h-full transition-shadow hover:shadow-md',
          today && 'border-l-4 border-l-primary-500',
          past && 'border-l-4 border-l-warning-500',
          className
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                {inspection.code}
              </span>
              {inspection.status && <InspectionStatusBadge status={inspection.status} />}
            </div>

            <h3 className="mb-2 truncate text-base font-semibold text-[rgb(var(--color-text))]">
              {inspection.title}
            </h3>

            <div className="space-y-1 text-sm text-[rgb(var(--color-text-secondary))]">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{objectName}</span>
              </div>

              {inspection.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{inspection.location}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 flex-shrink-0" />
                <span className={cn(today && 'font-medium text-primary-600')}>
                  {formatDate(plannedDate)}
                </span>
                {inspection.planned_time && (
                  <>
                    <Clock className="ml-2 h-4 w-4 flex-shrink-0" />
                    <span>{formatTime(inspection.planned_time)}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-1 text-sm text-[rgb(var(--color-text-secondary))]">
              <Users className="h-4 w-4" />
              <span>
                {confirmedCount}/{totalParticipants}
              </span>
            </div>

            {defects.length > 0 && (
              <span className="rounded-full bg-secondary-100 px-2 py-0.5 text-xs font-medium text-[rgb(var(--color-text-secondary))] dark:bg-secondary-800">
                {defects.length} дефектов
              </span>
            )}

            {today && (
              <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700 dark:bg-primary-900/50 dark:text-primary-400">
                Сегодня
              </span>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
