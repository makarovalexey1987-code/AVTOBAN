import { Link } from 'react-router-dom';
import { MapPin, Calendar, User, ChevronRight } from 'lucide-react';
import { Card, Badge } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/formatters';
import { ParticipationDeadline } from './ParticipationDeadline';
import { ConfirmParticipationButton } from './ConfirmParticipationButton';
import { useConfirmParticipation } from '../hooks/useInspectionInvites';
import type { InspectionInvite, ParticipationStatus } from '@/shared/types/inspection';

interface InspectionInviteCardProps {
  invite: InspectionInvite;
}

const statusLabels: Record<ParticipationStatus, string> = {
  pending: 'Ожидает подтверждения',
  confirmed: 'Подтверждено',
  declined: 'Отклонено',
  no_response: 'Нет ответа',
};

const statusVariants: Record<ParticipationStatus, 'default' | 'success' | 'danger' | 'warning'> = {
  pending: 'warning',
  confirmed: 'success',
  declined: 'danger',
  no_response: 'danger',
};

export function InspectionInviteCard({ invite }: InspectionInviteCardProps) {
  const { mutate, isPending } = useConfirmParticipation(invite.inspectionId);
  const detailPath = `/inspections/${invite.inspectionId}`;

  return (
    <Card>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2">
            <Badge variant={statusVariants[invite.participationStatus]}>
              {statusLabels[invite.participationStatus]}
            </Badge>
          </div>

          <h3 className="text-[rgb(var(--color-text))]">
            <Link
              to={detailPath}
              className="group inline-flex max-w-full items-center gap-1 font-medium hover:underline"
            >
              <span className="truncate">{invite.inspection.object.name}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[rgb(var(--color-text-secondary))] group-hover:text-[rgb(var(--color-text))]" />
            </Link>
          </h3>

          <div className="mt-2 space-y-1">
            <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatDateTime(invite.inspection.inspectionDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
              <MapPin className="h-3.5 w-3.5" />
              <span className="truncate">{invite.inspection.object.address}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
              <User className="h-3.5 w-3.5" />
              <span>{invite.inspection.inspectorName}</span>
            </div>
          </div>

          {invite.participationStatus === 'pending' && (
            <div className="mt-3">
              <ParticipationDeadline deadline={invite.confirmationDeadline} />
            </div>
          )}
        </div>

        {invite.participationStatus === 'pending' && (
          <div
            className="shrink-0 flex flex-col items-stretch gap-2 sm:items-end"
            onClick={(e) => e.stopPropagation()}
          >
            <ConfirmParticipationButton
              onClick={() => {
                mutate(undefined);
              }}
              isLoading={isPending}
              className="w-full min-w-[200px] sm:w-auto"
            />
          </div>
        )}
      </div>
    </Card>
  );
}
