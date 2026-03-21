import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, User, Calendar, Image, Play, Send, MessageSquare } from 'lucide-react';
import { Card, CardContent, Badge, Spinner, Button, ErrorBoundary } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/formatters';
import { useDefect } from '../hooks/useDefect';
import { useDefectActions } from '../hooks/useDefectActions';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { DefectDeadlineIndicator } from '../components/DefectDeadlineIndicator';
import { DefectActionPanel } from '../components/DefectActionPanel';
import { InitiateDisputeModal } from '../components/InitiateDisputeModal';
import { SubmitResolutionForm } from '../components/SubmitResolutionForm';
import type { DefectStatus } from '@/shared/types/defect';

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

const severityLabels: Record<string, string> = {
  low: 'Низкая',
  medium: 'Средняя',
  high: 'Высокая',
  critical: 'Критическая',
};

function DefectDetailPageContent() {
  const { id } = useParams<{ id: string }>();
  const defectId = id ?? '';
  const { defect, history, isLoading, error } = useDefect(defectId);
  const { accept, isAccepting, dispute, isDisputing, submitResolution, isSubmittingResolution } = useDefectActions(defectId);
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [isResolutionFormOpen, setIsResolutionFormOpen] = useState(false);
  const isMobile = useIsMobile();

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-[rgb(var(--color-text-secondary))]">
          Ошибка загрузки: {error instanceof Error ? error.message : 'Неизвестная ошибка'}
        </p>
      </div>
    );
  }

  if (!defect) {
    return (
      <div className="py-12 text-center">
        <p className="text-[rgb(var(--color-text-secondary))]">Дефект не найден</p>
      </div>
    );
  }

  const deadline =
    defect.status === 'assigned' || defect.status === 'new'
      ? defect.reactionDeadline
      : defect.resolutionDeadline;
  const safeStatus = defect.status ?? 'assigned';

  return (
    <>
      <div className="space-y-4">
        <Card>
          <CardContent>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="primary">{statusLabels[defect.status] ?? defect.status ?? '—'}</Badge>
              <Badge variant={defect.severity === 'critical' ? 'danger' : defect.severity === 'high' ? 'warning' : 'default'}>
                {severityLabels[defect.severity] ?? defect.severity ?? '—'}
              </Badge>
            </div>

            <h2 className="text-lg font-semibold text-[rgb(var(--color-text))]">
              {defect.title}
            </h2>

            {defect.description && (
              <p className="mt-2 text-sm text-[rgb(var(--color-text-secondary))]">
                {defect.description}
              </p>
            )}

            <div className="mt-4 space-y-2">
              {defect.object?.name && (
                <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                  <MapPin className="h-4 w-4" />
                  <span>{defect.object.name}</span>
                </div>
              )}
              {defect.location && (
                <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                  <MapPin className="h-4 w-4" />
                  <span>{defect.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                <User className="h-4 w-4" />
                <span>Инспектор: {defect.inspectorName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                <Calendar className="h-4 w-4" />
                <span>Создано: {formatDateTime(defect.createdAt)}</span>
              </div>
            </div>

            <div className="mt-4">
              <DefectDeadlineIndicator deadline={deadline} />
            </div>
          </CardContent>
        </Card>

        {!isMobile && (safeStatus === 'assigned' || safeStatus === 'in_progress') && (
          <Card>
            <CardContent>
              <DefectActionPanel
                status={safeStatus}
                onAccept={() => accept()}
                onDispute={() => setIsDisputeModalOpen(true)}
                onSubmitResolution={() => setIsResolutionFormOpen(true)}
                isAccepting={isAccepting}
                isDisputing={isDisputing}
              />
            </CardContent>
          </Card>
        )}

        {defect.photos && defect.photos.length > 0 && (
          <Card>
            <CardContent>
              <div className="mb-3 flex items-center gap-2">
                <Image className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
                <span className="font-medium text-[rgb(var(--color-text))]">
                  Фото ({defect.photos.length})
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {defect.photos.map((photo) => (
                  <img
                    key={photo.id}
                    src={photo.thumbnailUrl}
                    alt=""
                    className="aspect-square rounded-lg object-cover"
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {history && history.length > 0 && (
          <Card>
            <CardContent>
              <h3 className="mb-3 font-medium text-[rgb(var(--color-text))]">История</h3>
              <div className="space-y-3">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="border-l-2 border-[rgb(var(--color-border))] pl-3"
                  >
                    <p className="text-sm font-medium text-[rgb(var(--color-text))]">
                      {item.description}
                    </p>
                    <p className="text-xs text-[rgb(var(--color-text-secondary))]">
                      {item.userName} - {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {isMobile && <div className="h-24" />}
      </div>

      {isMobile && (safeStatus === 'assigned' || safeStatus === 'in_progress') && (
        <MobileActionBar
          status={safeStatus}
          onAccept={() => accept()}
          onDispute={() => setIsDisputeModalOpen(true)}
          onSubmitResolution={() => setIsResolutionFormOpen(true)}
          isAccepting={isAccepting}
          isDisputing={isDisputing}
        />
      )}

      <InitiateDisputeModal
        isOpen={isDisputeModalOpen}
        onClose={() => setIsDisputeModalOpen(false)}
        onSubmit={(data) => {
          dispute(data.reason, {
            onSuccess: () => setIsDisputeModalOpen(false),
          });
        }}
        defectTitle={defect.title}
        isSubmitting={isDisputing}
      />

      <SubmitResolutionForm
        isOpen={isResolutionFormOpen}
        onClose={() => setIsResolutionFormOpen(false)}
        onSubmit={(data) => {
          submitResolution(
            {
              comment: data.comment,
              actualCompletionDate: data.actualCompletionDate,
              photoIds: [],
              files: data.files,
            },
            {
              onSuccess: () => setIsResolutionFormOpen(false),
            }
          );
        }}
        isSubmitting={isSubmittingResolution}
      />
    </>
  );
}

export function DefectDetailPage() {
  return (
    <ErrorBoundary>
      <DefectDetailPageContent />
    </ErrorBoundary>
  );
}

interface MobileActionBarProps {
  status: DefectStatus;
  onAccept: () => void;
  onDispute: () => void;
  onSubmitResolution: () => void;
  isAccepting?: boolean;
  isDisputing?: boolean;
}

function MobileActionBar({ 
  status, 
  onAccept, 
  onDispute, 
  onSubmitResolution, 
  isAccepting,
  isDisputing,
}: MobileActionBarProps) {
  if (status === 'assigned') {
    return (
      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/95 backdrop-blur px-4 py-3 safe-area-bottom">
        <div className="flex gap-3">
          <Button
            variant="success"
            onClick={onAccept}
            isLoading={isAccepting}
            leftIcon={<Play className="h-5 w-5" />}
            className="flex-1 min-h-[48px] touch-manipulation active:scale-[0.98] transition-transform"
            data-testid="defect-accept"
          >
            В работу
          </Button>
          <Button
            variant="secondary"
            onClick={onDispute}
            leftIcon={<MessageSquare className="h-5 w-5" />}
            className="min-h-[48px] min-w-[48px] touch-manipulation active:scale-[0.98] transition-transform"
            aria-label="Спор"
            isLoading={isDisputing}
            disabled={isDisputing}
            data-testid="defect-dispute"
          >
            <span className="sr-only sm:not-sr-only">Спор</span>
          </Button>
        </div>
      </div>
    );
  }

  if (status === 'in_progress') {
    return (
      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/95 backdrop-blur px-4 py-3 safe-area-bottom">
        <Button
          variant="success"
          onClick={onSubmitResolution}
          leftIcon={<Send className="h-5 w-5" />}
          className="w-full min-h-[48px] touch-manipulation active:scale-[0.98] transition-transform"
          data-testid="defect-submit-resolution"
        >
          Заявить об устранении
        </Button>
      </div>
    );
  }

  return null;
}
