import { useParams } from 'react-router-dom';
import { MapPin, Calendar, User, Clock } from 'lucide-react';
import { Card, CardContent, Badge, Spinner } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/formatters';
import { useInspection, useConfirmParticipation } from '../hooks/useInspectionInvites';
import { ConfirmParticipationButton } from '../components/ConfirmParticipationButton';
import { ParticipationDeadline } from '../components/ParticipationDeadline';
import type { InspectionStatus } from '@/shared/types/inspection';

const inspectionStatusLabels: Record<InspectionStatus, string> = {
  scheduled: 'Запланирован',
  in_progress: 'В процессе',
  completed: 'Завершен',
  cancelled: 'Отменен',
};

export function InspectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: inspection, isLoading } = useInspection(id!);
  const { mutate: confirm, isPending: isConfirming } = useConfirmParticipation(id!);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!inspection) {
    return (
      <div className="py-12 text-center">
        <p className="text-[rgb(var(--color-text-secondary))]">Осмотр не найден</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
        <Card>
          <CardContent>
            <div className="mb-3">
              <Badge variant="primary">{inspectionStatusLabels[inspection.status]}</Badge>
            </div>

            <h2 className="text-lg font-semibold text-[rgb(var(--color-text))]">
              {inspection.object.name}
            </h2>

            {inspection.description && (
              <p className="mt-2 text-sm text-[rgb(var(--color-text-secondary))]">
                {inspection.description}
              </p>
            )}

            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                <Calendar className="h-4 w-4" />
                <span>Дата: {formatDateTime(inspection.inspectionDate)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                <MapPin className="h-4 w-4" />
                <span>{inspection.object.address}</span>
              </div>
              {inspection.location && (
                <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                  <MapPin className="h-4 w-4" />
                  <span>Место: {inspection.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                <User className="h-4 w-4" />
                <span>Инспектор: {inspection.inspectorName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                <Clock className="h-4 w-4" />
                <span>Создано: {formatDateTime(inspection.createdAt)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="mb-3 font-medium text-[rgb(var(--color-text))]">
              Ваше участие
            </h3>
            <p className="mb-4 text-sm text-[rgb(var(--color-text-secondary))]">
              Подтвердите участие в этом осмотре. Инспектор получит уведомление о подтверждении.
            </p>
            <ParticipationDeadline deadline={inspection.createdAt} className="mb-4" />
            <ConfirmParticipationButton onClick={() => confirm(undefined)} isLoading={isConfirming} />
          </CardContent>
        </Card>
      </div>
  );
}
