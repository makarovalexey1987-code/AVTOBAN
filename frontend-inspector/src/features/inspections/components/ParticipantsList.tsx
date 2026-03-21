import { useState } from 'react';
import { UserPlus, X, Check, Clock, XCircle, User, Building2 } from 'lucide-react';
import { Button, Card } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/formatters';
import type { InspectionParticipant, ParticipantRole } from '../types';

interface ParticipantsListProps {
  participants: InspectionParticipant[];
  canManage?: boolean;
  onInvite?: () => void;
  onRemove?: (participantId: number) => void;
}

const ROLE_LABELS: Record<ParticipantRole, string> = {
  ORGANIZER: 'Организатор',
  INSPECTOR: 'Инспектор',
  CONTRACTOR_REP: 'Представитель подрядчика',
  OBSERVER: 'Наблюдатель',
};

function getStatusIcon(status: InspectionParticipant['confirmation_status']) {
  switch (status) {
    case 'CONFIRMED':
      return <Check className="h-4 w-4 text-success-600" />;
    case 'DECLINED':
      return <XCircle className="h-4 w-4 text-danger-600" />;
    default:
      return <Clock className="h-4 w-4 text-warning-600" />;
  }
}

function getStatusLabel(status: InspectionParticipant['confirmation_status']) {
  switch (status) {
    case 'CONFIRMED':
      return 'Подтверждено';
    case 'DECLINED':
      return 'Отклонено';
    default:
      return 'Ожидает';
  }
}

export function ParticipantsList({
  participants,
  canManage = false,
  onInvite,
  onRemove,
}: ParticipantsListProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (participants.length === 0) {
    return (
      <Card>
        <div className="py-8 text-center">
          <p className="mb-4 text-[rgb(var(--color-text-secondary))]">
            Участники не добавлены
          </p>
          {canManage && onInvite && (
            <Button onClick={onInvite}>
              <UserPlus className="mr-2 h-4 w-4" />
              Пригласить участника
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-[rgb(var(--color-text))]">
          Участники ({participants.length})
        </h3>
        {canManage && onInvite && (
          <Button variant="outline" size="sm" onClick={onInvite}>
            <UserPlus className="mr-2 h-4 w-4" />
            Пригласить
          </Button>
        )}
      </div>

      <div className="divide-y divide-[rgb(var(--color-border))]">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className="py-3 first:pt-0 last:pb-0"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-100 dark:bg-secondary-800">
                  {participant.user ? (
                    <User className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                  ) : (
                    <Building2 className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-[rgb(var(--color-text))]">
                    {participant.user?.fullName || participant.contractor?.name}
                  </p>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                    {ROLE_LABELS[participant.role]}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    {getStatusIcon(participant.confirmation_status)}
                    <span className="text-xs text-[rgb(var(--color-text-secondary))]">
                      {getStatusLabel(participant.confirmation_status)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setExpandedId(expandedId === participant.id ? null : participant.id)
                  }
                  className="text-sm text-primary-600 hover:underline"
                >
                  {expandedId === participant.id ? 'Скрыть' : 'Подробнее'}
                </button>
                {canManage && onRemove && participant.role !== 'ORGANIZER' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(participant.id)}
                  >
                    <X className="h-4 w-4 text-danger-600" />
                  </Button>
                )}
              </div>
            </div>

            {expandedId === participant.id && (
              <div className="mt-3 ml-13 space-y-2 rounded-lg bg-[rgb(var(--color-surface-soft))]/70 p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[rgb(var(--color-text-secondary))]">
                    Приглашен:
                  </span>
                  <span className="text-[rgb(var(--color-text))]">
                    {formatDateTime(participant.invited_at)}
                  </span>
                </div>
                {participant.invitation_deadline && (
                  <div className="flex justify-between">
                    <span className="text-[rgb(var(--color-text-secondary))]">
                      Срок подтверждения:
                    </span>
                    <span className="text-[rgb(var(--color-text))]">
                      {formatDateTime(participant.invitation_deadline)}
                    </span>
                  </div>
                )}
                {participant.confirmed_at && (
                  <div className="flex justify-between">
                    <span className="text-[rgb(var(--color-text-secondary))]">
                      Подтверждено:
                    </span>
                    <span className="text-[rgb(var(--color-text))]">
                      {formatDateTime(participant.confirmed_at)}
                    </span>
                  </div>
                )}
                {participant.attended !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-[rgb(var(--color-text-secondary))]">
                      Присутствовал:
                    </span>
                    <span className="text-[rgb(var(--color-text))]">
                      {participant.attended ? 'Да' : 'Нет'}
                    </span>
                  </div>
                )}
                {participant.notes && (
                  <div>
                    <span className="text-[rgb(var(--color-text-secondary))]">
                      Примечание:
                    </span>
                    <p className="mt-1 text-[rgb(var(--color-text))]">
                      {participant.notes}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
