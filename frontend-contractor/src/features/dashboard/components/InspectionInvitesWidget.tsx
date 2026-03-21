import { Link } from 'react-router-dom';
import { ChevronRight, Calendar } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, EmptyState } from '@/shared/ui';
import { formatDateTime, formatDeadline } from '@/shared/lib/formatters';
import type { InspectionInvite } from '@/shared/types/inspection';

interface InspectionInvitesWidgetProps {
  invites?: InspectionInvite[];
  isLoading?: boolean;
}

export function InspectionInvitesWidget({ invites = [], isLoading }: InspectionInvitesWidgetProps) {
  const pendingInvites = invites.filter((i) => i.participationStatus === 'pending');

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Приглашения на осмотр</CardTitle>
        <Link
          to="/inspections"
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          Смотреть все
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-lg bg-secondary-100 dark:bg-secondary-800" />
            ))}
          </div>
        ) : pendingInvites.length === 0 ? (
          <EmptyState
            icon={<Calendar className="h-8 w-8" />}
            title="Нет ожидающих приглашений"
            description="У вас нет приглашений на осмотр, ожидающих подтверждения"
          />
        ) : (
          <div className="space-y-3">
            {pendingInvites.slice(0, 3).map((invite) => {
              const deadline = formatDeadline(invite.confirmationDeadline);
              return (
                <Link
                  key={invite.id}
                  to={`/inspections/${invite.inspectionId}`}
                  className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-3 transition-colors hover:bg-[rgb(var(--color-bg-secondary))]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[rgb(var(--color-text))]">
                      {invite.inspection?.object?.name ?? '-'}
                    </p>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      {formatDateTime(invite.inspection?.inspectionDate ?? '')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={deadline.isOverdue ? 'danger' : deadline.isUrgent ? 'warning' : 'default'}
                    >
                      {deadline.text}
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
