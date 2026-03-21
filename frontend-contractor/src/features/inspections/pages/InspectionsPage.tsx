import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Search } from 'lucide-react';
import { Button, SkeletonCard, EmptyState } from '@/shared/ui';
import { useInspectionInvites } from '../hooks/useInspectionInvites';
import { InspectionInviteCard } from '../components/InspectionInviteCard';
import { InspectionFilters } from '../components/InspectionFilters';
import type { ParticipationStatus } from '@/shared/types/inspection';

const CARDS_GRID_CLASS = 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4';

const PARTICIPATION_STATUSES: ParticipationStatus[] = [
  'pending',
  'confirmed',
  'declined',
  'no_response',
];

function parseStatusParam(value: string | null): ParticipationStatus | 'all' {
  if (!value || value === 'all') return 'all';
  if (PARTICIPATION_STATUSES.includes(value as ParticipationStatus)) {
    return value as ParticipationStatus;
  }
  return 'all';
}

export function InspectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const statusFilter = parseStatusParam(searchParams.get('status'));

  const { data, isLoading } = useInspectionInvites();

  const filteredInvites = useMemo(() => {
    if (!data?.length) return [];
    const q = search.trim().toLowerCase();
    return data.filter((invite) => {
      if (statusFilter !== 'all' && invite.participationStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const name = invite.inspection.object.name.toLowerCase();
      const address = invite.inspection.object.address.toLowerCase();
      const inspector = invite.inspection.inspectorName.toLowerCase();
      return name.includes(q) || address.includes(q) || inspector.includes(q);
    });
  }, [data, search, statusFilter]);

  const handleSearchChange = (value: string) => {
    if (value) {
      searchParams.set('search', value);
    } else {
      searchParams.delete('search');
    }
    setSearchParams(searchParams);
  };

  const handleStatusChange = (value: ParticipationStatus | 'all') => {
    if (value === 'all') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', value);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setSearchParams({});
  };

  if (isLoading) {
    return (
      <div className={CARDS_GRID_CLASS}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="min-w-0 h-full">
            <SkeletonCard className="h-full min-h-[180px]" />
          </div>
        ))}
      </div>
    );
  }

  if (!data?.length) {
    return (
      <EmptyState
        icon={<Calendar className="h-12 w-12" />}
        title="Нет приглашений на осмотр"
        description="Сейчас у вас нет приглашений на осмотр"
      />
    );
  }

  return (
    <>
      <div className="mb-4 space-y-4">
        <InspectionFilters
          search={search}
          status={statusFilter}
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onReset={handleResetFilters}
        />
      </div>

      {filteredInvites.length === 0 ? (
        <EmptyState
          icon={<Search className="h-12 w-12" />}
          title="Ничего не найдено"
          description="Попробуйте изменить поиск или статус. Можно сбросить фильтры и показать все приглашения."
          action={
            <Button variant="secondary" size="sm" onClick={handleResetFilters}>
              Сбросить фильтры
            </Button>
          }
        />
      ) : (
        <div className={CARDS_GRID_CLASS}>
          {filteredInvites.map((invite) => (
            <div key={invite.id} className="min-w-0 h-full">
              <InspectionInviteCard invite={invite} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
