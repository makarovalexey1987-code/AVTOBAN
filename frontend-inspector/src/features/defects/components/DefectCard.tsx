import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, AlertTriangle, Clock, Building2 } from 'lucide-react';
import { Card } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { getMediaUrl } from '@/shared/lib/mediaUrl';
import { formatDate } from '@/shared/lib/formatters';
import type { Defect } from '../types';
import { DefectStatusBadge } from './DefectStatusBadge';

interface DefectCardProps {
  defect: Defect;
  className?: string;
  compact?: boolean;
  rowNumber?: number;
  actions?: ReactNode;
  selectable?: boolean;
  selected?: boolean;
  onSelectChange?: (checked: boolean) => void;
}

function isOverdue(defect: Defect): boolean {
  if (!defect.resolution_deadline) return false;
  return new Date(defect.resolution_deadline) < new Date();
}

function getDaysUntilDeadline(deadline: string): number {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diff = deadlineDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

const DEFAULT_CRITICALITY_COLOR = '#6b7280';

function getCriticalityInfo(defect: Defect) {
  const color = defect.criticality?.color ?? defect.criticality_color ?? DEFAULT_CRITICALITY_COLOR;
  const name = defect.criticality?.name ?? defect.criticality_name ?? '-';
  return { color, name };
}

function getObjectName(defect: Defect): string {
  return defect.object?.name ?? defect.object_name ?? '-';
}

function formatRoadAddress(defect: Defect): string {
  const roadAddress = defect.road_address;
  if (!roadAddress) return defect.location ?? '-';

  const parts = [
    roadAddress.road_name,
    roadAddress.km !== undefined ? `км ${roadAddress.km}` : undefined,
    roadAddress.picket !== undefined ? `пк ${roadAddress.picket}` : undefined,
    roadAddress.direction,
  ].filter(Boolean);

  if (parts.length === 0) {
    return defect.location ?? '-';
  }

  return parts.join(', ');
}

function getDeadlineLabel(defect: Defect, overdue: boolean, daysLeft: number | null): string {
  const deadline = defect.resolution_deadline ?? defect.response_deadline;
  if (!deadline) return '—';
  if (overdue) return 'Просрочен';
  if (daysLeft === null) return formatDate(deadline);
  if (daysLeft <= 3) return `Срочно ${daysLeft}д`;
  return formatDate(deadline);
}

function getStatusInfo(defect: Defect): { name: string; color: string } {
  return {
    name: defect.status?.name ?? defect.status_name ?? '-',
    color: defect.status?.color ?? defect.status_color ?? DEFAULT_CRITICALITY_COLOR,
  };
}

export function DefectCard({
  defect,
  className,
  compact = false,
  rowNumber,
  actions,
  selectable = false,
  selected = false,
  onSelectChange,
}: DefectCardProps) {
  const navigate = useNavigate();
  const overdue = isOverdue(defect);
  const daysLeft = defect.resolution_deadline
    ? getDaysUntilDeadline(defect.resolution_deadline)
    : null;
  const criticality = getCriticalityInfo(defect);
  const objectName = getObjectName(defect);
  const roadAddress = formatRoadAddress(defect);
  const statusInfo = getStatusInfo(defect);
  const media = defect.media ?? [];


  const checkboxBlock = selectable && (
    <div
      className="absolute left-2 top-1/2 z-10 -translate-y-1/2"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={(e) => onSelectChange?.(e.target.checked)}
        aria-label={`Выбрать дефект ${defect.code}`}
        className="h-4 w-4 rounded border-[rgb(var(--color-border))] text-accent-500 focus:ring-accent-400"
      />
    </div>
  );

  if (compact) {
    return (
      <div
        role="link"
        tabIndex={0}
        onClick={() => navigate(`/defects/${defect.id}`)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            navigate(`/defects/${defect.id}`);
          }
        }}
      >
        <div
          className={cn(
            'relative flex items-center gap-4 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/50 px-4 py-3 transition-all hover:bg-[rgb(var(--color-surface))] focus:outline-none focus:ring-2 focus:ring-primary-400/50',
            selectable && 'pl-10',
            overdue && 'border-l-4 border-l-danger-500',
            className
          )}
        >
          {checkboxBlock}
          <span className="w-8 shrink-0 text-right text-sm font-medium text-[rgb(var(--color-text-secondary))]">
            {rowNumber ?? '—'}
          </span>

          <span className="w-20 shrink-0 text-sm font-medium text-[rgb(var(--color-text-secondary))]">
            {defect.code}
          </span>

          <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-[rgb(var(--color-text))]">
            {defect.title}
          </h3>

          <span className="hidden w-32 shrink-0 truncate text-sm text-[rgb(var(--color-text-secondary))] lg:block">
            {objectName}
          </span>

          <span className="hidden w-32 shrink-0 truncate text-sm text-[rgb(var(--color-text-secondary))] xl:block">
            {roadAddress}
          </span>

          <div className="hidden w-24 shrink-0 lg:block">
            <DefectStatusBadge status={statusInfo} />
          </div>

          <div
            className={cn(
              'hidden w-20 shrink-0 items-center justify-end gap-1 text-right text-xs xl:flex',
              overdue
                ? 'text-danger-600'
                : daysLeft !== null && daysLeft <= 3
                  ? 'text-warning-600'
                  : 'text-[rgb(var(--color-text-secondary))]'
            )}
          >
            {overdue || (daysLeft !== null && daysLeft <= 3) ? (
              <AlertTriangle className="h-3 w-3" aria-hidden />
            ) : (
              <Clock className="h-3 w-3" aria-hidden />
            )}
            <span>{getDeadlineLabel(defect, overdue, daysLeft)}</span>
          </div>

          <span className="hidden w-28 shrink-0 truncate text-sm text-[rgb(var(--color-text-secondary))] 2xl:block">
            {defect.contractor_name ?? defect.assigned_contractor?.name ?? 'Не назначен'}
          </span>

          <span className="hidden w-10 shrink-0 text-right text-sm text-[rgb(var(--color-text-secondary))] 2xl:block">
            {defect.media_count ?? media.length}
          </span>

          <div
            className="hidden w-28 shrink-0 items-center justify-end gap-2 xl:flex"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            {actions}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/defects/${defect.id}`)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          navigate(`/defects/${defect.id}`);
        }
      }}
      className="flex h-full flex-col"
    >
      <Card
        className={cn(
          'relative flex h-full min-h-0 flex-1 flex-col cursor-pointer transition-all hover:shadow-md',
          selectable && 'pl-10',
          overdue && 'border-l-4 border-l-danger-500',
          selected
            ? 'border-[rgb(var(--color-accent))] bg-[rgb(var(--color-accent))]/12 shadow-glow'
            : 'hover:border-[rgb(var(--color-accent))]/35',
          className
        )}
      >
        {checkboxBlock}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'text-sm font-medium',
                    selected ? 'text-[rgb(var(--color-accent))]' : 'text-[rgb(var(--color-text-secondary))]'
                  )}
                >
                  {defect.code}
                </span>
                <DefectStatusBadge status={statusInfo} />
                <span
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: `${criticality.color}20`,
                    color: criticality.color,
                  }}
                >
                  {criticality.name}
                </span>
                {daysLeft !== null && !overdue && daysLeft <= 3 && (
                  <span className="inline-flex items-center rounded-full bg-warning-100 px-2 py-0.5 text-xs font-medium text-warning-700 dark:bg-warning-900 dark:text-warning-300">
                    Срочно
                  </span>
                )}
              </div>

              <h3
                className={cn(
                  'mb-2 min-h-[2.75rem] text-base font-semibold leading-snug line-clamp-2',
                  selected ? 'text-[rgb(var(--color-accent))]' : 'text-[rgb(var(--color-text))]'
                )}
              >
                {defect.title}
              </h3>

              <div className="min-h-[4.25rem] space-y-1 text-sm text-[rgb(var(--color-text-secondary))]">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 flex-shrink-0" />
                  <span className="line-clamp-1 min-w-0">{objectName}</span>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 flex-shrink-0" />
                  <span className="line-clamp-1 min-w-0">{defect.location ?? '—'}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{formatDate(defect.detected_at)}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-end justify-between gap-2 self-stretch">
              {media.length > 0 && (
                <div className="flex -space-x-2">
                  {media.slice(0, 3).map((m) => (
                    <div
                      key={m.id}
                      className="h-10 w-10 overflow-hidden rounded-lg border-2 border-[rgb(var(--color-bg))]"
                    >
                      {(m.thumbnail || m.file) && m.file_type === 'IMAGE' ? (
                        <img
                          src={getMediaUrl(m.thumbnail || m.file)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-secondary-100 dark:bg-secondary-800">
                          <span className="text-xs text-[rgb(var(--color-text-secondary))]">
                            {m.file_type?.charAt(0) ?? '?'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                  {media.length > 3 && (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[rgb(var(--color-bg))] bg-secondary-100 dark:bg-secondary-800">
                      <span className="text-xs font-medium text-[rgb(var(--color-text-secondary))]">
                        +{media.length - 3}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {daysLeft !== null && (
                <div
                  className={cn(
                    'mt-auto flex items-center gap-1 text-xs',
                    overdue
                      ? 'text-danger-600'
                      : daysLeft <= 3
                        ? 'text-warning-600'
                        : 'text-[rgb(var(--color-text-secondary))]'
                  )}
                >
                  {overdue ? (
                    <>
                      <AlertTriangle className="h-3 w-3" />
                      <span>Просрочен</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3" />
                      <span>
                        {daysLeft} {daysLeft === 1 ? 'день' : daysLeft < 5 ? 'дня' : 'дней'}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {actions && (
          <div
            className="mt-auto flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[rgb(var(--color-border))] pt-3"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            role="group"
          >
            {actions}
          </div>
        )}
      </Card>
    </div>
  );
}
