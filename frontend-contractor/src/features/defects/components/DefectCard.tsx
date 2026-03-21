import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ChevronRight, Play, MessageSquare, Shield } from 'lucide-react';
import { Card, Badge, Button, SwipeableCard } from '@/shared/ui';
import { DefectDeadlineIndicator } from './DefectDeadlineIndicator';
import { formatRoadAddress } from '@/shared/lib/roadAddress';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { cn } from '@/shared/lib/cn';
import { formatDate } from '@/shared/lib/formatters';
import type { Defect, DefectStatus } from '@/shared/types/defect';

interface DefectCardProps {
  defect: Defect;
  onAccept?: () => void;
  onDispute?: () => void;
  onSubmitResolution?: () => void;
  showSwipeActions?: boolean;
  compact?: boolean;
  /** Сетка на странице списка; `list` — прежняя широкая карточка с боковыми действиями на sm+. */
  layout?: 'list' | 'grid';
  rowNumber?: number;
  actions?: ReactNode;
}

const statusLabels: Record<DefectStatus, string> = {
  new: 'Новый',
  assigned: 'Назначено',
  in_progress: 'В работе',
  resolution_submitted: 'Решение отправлено',
  under_review: 'На проверке',
  resolved: 'Исправлено',
  disputed: 'В споре',
  rejected: 'Отклонено',
};

const statusVariants: Record<DefectStatus, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
  new: 'default',
  assigned: 'warning',
  in_progress: 'primary',
  resolution_submitted: 'primary',
  under_review: 'primary',
  resolved: 'success',
  disputed: 'warning',
  rejected: 'danger',
};

const severityVariants: Record<string, 'default' | 'warning' | 'danger'> = {
  low: 'default',
  medium: 'default',
  high: 'warning',
  critical: 'danger',
};

const severityLabels: Record<string, string> = {
  low: 'Низкая',
  medium: 'Средняя',
  high: 'Высокая',
  critical: 'Критическая',
};

export function DefectCard({
  defect,
  onAccept,
  onDispute,
  onSubmitResolution,
  showSwipeActions = true,
  compact = false,
  layout = 'list',
  rowNumber,
  actions,
}: DefectCardProps) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const isGridLayout = layout === 'grid';
  const canSwipe = showSwipeActions && defect.status === 'assigned';
  const deadline =
    defect.status === 'assigned' || defect.status === 'new'
      ? defect.reactionDeadline
      : defect.resolutionDeadline;
  const { isOverdue, isUrgent } = getDeadlineStatus(deadline);
  const hasCustomActions = Boolean(actions);
  const hasWorkflowActions =
    (defect.status === 'assigned' && Boolean(onAccept)) ||
    (defect.status === 'assigned' && Boolean(onDispute)) ||
    (defect.status === 'in_progress' && Boolean(onSubmitResolution));
  const hasOpenAction = !hasCustomActions && !hasWorkflowActions;
  const showTileActions = hasCustomActions || hasWorkflowActions || hasOpenAction;
  const hasCompactWorkflowActions = hasCustomActions || hasWorkflowActions;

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
        className={cn(
          'hidden items-center gap-4 rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/70 px-4 py-3 lg:flex',
          isOverdue && 'border-l-4 border-l-danger-500'
        )}
      >
        <span className="w-10 shrink-0 text-right text-sm text-[rgb(var(--color-text-secondary))]">
          {rowNumber ?? '—'}
        </span>
        <span className="w-24 shrink-0 text-sm font-medium text-[rgb(var(--color-text-secondary))]">
          {defect.code ?? '—'}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-[rgb(var(--color-text))]">
          {defect.title}
        </span>
        <span className="w-40 shrink-0 truncate text-sm text-[rgb(var(--color-text-secondary))]">
          {defect.object.name}
        </span>
        <span className="w-28 shrink-0">
          <Badge variant={statusVariants[defect.status]}>{statusLabels[defect.status]}</Badge>
        </span>
        <span className={cn('w-24 shrink-0 text-right text-xs', isOverdue ? 'text-danger-500' : 'text-[rgb(var(--color-text-secondary))]')}>
          {isOverdue ? 'Просрочено' : deadline ? formatDate(deadline) : '—'}
        </span>
        <div className="flex w-40 shrink-0 justify-end gap-2" onClick={(event) => event.stopPropagation()}>
          {actions}
          {defect.status === 'assigned' && onAccept && (
            <Button size="sm" onClick={onAccept}>
              В работу
            </Button>
          )}
          {defect.status === 'assigned' && onDispute && (
            <Button size="sm" variant="secondary" onClick={onDispute}>
              Спор
            </Button>
          )}
          {defect.status === 'in_progress' && onSubmitResolution && (
            <Button size="sm" onClick={onSubmitResolution}>
              Заявить
            </Button>
          )}
          {!hasCompactWorkflowActions && (
            <Button
              size="sm"
              variant="secondary"
              data-testid="defect-open-compact"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/defects/${defect.id}`);
              }}
            >
              Открыть
            </Button>
          )}
        </div>
      </div>
    );
  }

  const cardContent = (
    <Card
      className={cn(
        'border-0 touch-manipulation',
        isGridLayout && 'flex h-full min-h-0 flex-col',
        (isOverdue || isUrgent) && 'ring-2',
        isOverdue && 'ring-danger-500/50',
        isUrgent && !isOverdue && 'ring-warning-500/50'
      )}
    >
      <div
        className={cn(
          'flex gap-3',
          showTileActions ? 'flex-col sm:flex-row sm:items-stretch' : 'flex-col',
          isGridLayout && 'min-h-0 flex-1 items-stretch'
        )}
      >
        <Link
          to={`/defects/${defect.id}`}
          className={cn(
            'block min-h-[44px] min-w-0 flex-1 rounded-lg p-1 -m-1 transition-colors active:bg-secondary-100 dark:active:bg-secondary-800/50',
            isGridLayout && 'flex min-h-0 flex-col'
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge variant={statusVariants[defect.status]}>{statusLabels[defect.status]}</Badge>
                {defect.isWarrantyCase && (
                  <Badge variant="primary" className="gap-1">
                    <Shield className="h-3 w-3" />
                    Гарантия
                  </Badge>
                )}
                {defect.isOverdue && <Badge variant="danger">Просрочено</Badge>}
                {!isMobile && (
                  <Badge variant={severityVariants[defect.severity] || 'default'}>
                    {severityLabels[defect.severity] || defect.severity}
                  </Badge>
                )}
              </div>
              <h3 className="font-medium text-[rgb(var(--color-text))] line-clamp-2">{defect.title}</h3>
              <div className="mt-2 flex flex-col gap-0.5 text-sm text-[rgb(var(--color-text-secondary))]">
                {!isMobile && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{defect.object.name}</span>
                  </div>
                )}
                {formatRoadAddress(defect.roadAddress as Record<string, unknown>) && (
                  <div className="text-xs">
                    {formatRoadAddress(defect.roadAddress as Record<string, unknown>)}
                  </div>
                )}
              </div>
            </div>
            <ChevronRight className="h-6 w-6 shrink-0 text-[rgb(var(--color-text-secondary))]" />
          </div>
          <div
            className={cn(
              'mt-3 flex items-center justify-between',
              isGridLayout && 'mt-auto'
            )}
          >
            <DefectDeadlineIndicator deadline={deadline} className={cn(isOverdue && 'animate-pulse')} />
            {!isMobile && defect.photos.length > 0 && (
              <span className="text-xs text-[rgb(var(--color-text-secondary))]">
                {defect.photos.length} фото
              </span>
            )}
          </div>
        </Link>
        {showTileActions && (
          <div
            className="flex shrink-0 flex-row flex-wrap items-center justify-end gap-2 sm:flex-col sm:justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            {actions}
            {defect.status === 'assigned' && onAccept && (
              <Button size="sm" onClick={onAccept} data-testid="defect-accept-tile">
                В работу
              </Button>
            )}
            {defect.status === 'assigned' && onDispute && (
              <Button size="sm" variant="secondary" onClick={onDispute} data-testid="defect-dispute-tile">
                Спор
              </Button>
            )}
            {defect.status === 'in_progress' && onSubmitResolution && (
              <Button size="sm" onClick={onSubmitResolution} data-testid="defect-submit-resolution-tile">
                Заявить
              </Button>
            )}
            {hasOpenAction && (
              <Button
                size="sm"
                variant="secondary"
                data-testid="defect-open-tile"
                onClick={() => navigate(`/defects/${defect.id}`)}
              >
                Открыть
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );

  if (!canSwipe) {
    return (
      <div
        className={cn(
          'overflow-hidden rounded-xl border border-[rgb(var(--color-border))]',
          isGridLayout && 'flex h-full min-h-0 flex-col'
        )}
      >
        {cardContent}
      </div>
    );
  }

  return (
    <SwipeableCard
      onSwipeRight={onAccept}
      onSwipeLeft={onDispute}
      rightAction={
        <div className="flex items-center gap-2 text-white min-h-[44px] min-w-[44px] justify-center">
          <Play className="h-6 w-6" />
          <span className="text-sm font-medium">Принять</span>
        </div>
      }
      leftAction={
        <div className="flex items-center gap-2 text-white min-h-[44px] min-w-[44px] justify-center">
          <MessageSquare className="h-6 w-6" />
          <span className="text-sm font-medium">Оспорить</span>
        </div>
      }
      className={cn(
        'border border-[rgb(var(--color-border))]',
        isGridLayout && 'flex h-full min-h-0 flex-col'
      )}
      contentClassName={isGridLayout ? 'flex min-h-0 flex-1 flex-col' : undefined}
      enableHaptic
    >
      {cardContent}
    </SwipeableCard>
  );
}

function getDeadlineStatus(deadline: string | undefined | null): { isOverdue: boolean; isUrgent: boolean } {
  if (!deadline) {
    return { isOverdue: false, isUrgent: false };
  }
  
  const deadlineDate = new Date(deadline);
  if (isNaN(deadlineDate.getTime())) {
    return { isOverdue: false, isUrgent: false };
  }
  
  const now = new Date();
  const hoursUntilDeadline = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  return {
    isOverdue: hoursUntilDeadline < 0,
    isUrgent: hoursUntilDeadline > 0 && hoursUntilDeadline <= 24,
  };
}
