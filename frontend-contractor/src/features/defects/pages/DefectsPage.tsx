import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List } from 'lucide-react';
import { Button } from '@/shared/ui';
import { useMyDefects } from '../hooks/useMyDefects';
import { useDefectActions } from '../hooks/useDefectActions';
import { DefectList } from '../components/DefectList';
import { DefectFilters } from '../components/DefectFilters';
import { InitiateDisputeModal } from '../components/InitiateDisputeModal';
import { SubmitResolutionForm } from '../components/SubmitResolutionForm';
import type { Defect, DefectStatus } from '@/shared/types/defect';

export function DefectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = (searchParams.get('status') as DefectStatus | 'all' | 'overdue') || 'all';
  const objectFilter = searchParams.get('object') || undefined;
  const processTypeFilter = searchParams.get('process_type') || undefined;
  const search = searchParams.get('search') || '';
  const overdueOnly = searchParams.get('overdue') === 'true';
  const [selectedDefect, setSelectedDefect] = useState<Defect | null>(null);
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [isResolutionFormOpen, setIsResolutionFormOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const queryParams: Record<string, string> = {};
  if (statusFilter !== 'all' && statusFilter !== 'overdue') {
    queryParams.status_code = statusFilter;
  }
  if (statusFilter === 'overdue' || overdueOnly) {
    queryParams.overdue = 'true';
  }
  if (objectFilter) {
    queryParams.object = objectFilter;
  }
  if (processTypeFilter) {
    queryParams.process_type = processTypeFilter;
  }
  if (search) {
    queryParams.search = search;
  }
  // По умолчанию скрывать завершённые
  const paramsToUse =
    Object.keys(queryParams).length > 0 ? queryParams : { exclude_completed: 'true' };

  const { data, isLoading } = useMyDefects(paramsToUse);

  const handleAccept = (defect: Defect) => {
    setSelectedDefect(defect);
  };

  const handleDispute = (defect: Defect) => {
    setSelectedDefect(defect);
    setIsDisputeModalOpen(true);
  };

  const handleSubmitResolution = (defect: Defect) => {
    setSelectedDefect(defect);
    setIsResolutionFormOpen(true);
  };

  const handleStatusChange = (status: DefectStatus | 'all' | 'overdue') => {
    if (status === 'all') {
      searchParams.delete('status');
      searchParams.delete('overdue');
    } else if (status === 'overdue') {
      searchParams.set('status', 'overdue');
      searchParams.set('overdue', 'true');
    } else {
      searchParams.set('status', status);
      searchParams.delete('overdue');
    }
    setSearchParams(searchParams);
  };

  const handleSearchChange = (value: string) => {
    if (value) {
      searchParams.set('search', value);
    } else {
      searchParams.delete('search');
    }
    setSearchParams(searchParams);
  };

  const handleOverdueChange = (value: boolean) => {
    if (value) {
      searchParams.set('overdue', 'true');
    } else {
      searchParams.delete('overdue');
      if (statusFilter === 'overdue') {
        searchParams.delete('status');
      }
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setSearchParams({});
  };

  return (
    <>
      <div className="mb-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <DefectFilters
            search={search}
            status={statusFilter}
            overdueOnly={overdueOnly}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
            onOverdueChange={handleOverdueChange}
            onReset={handleResetFilters}
          />

          <div className="hidden rounded-lg border border-[rgb(var(--color-border))] p-0.5 lg:inline-flex">
            <Button
              variant={viewMode === 'table' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setViewMode('table')}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'cards' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setViewMode('cards')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <DefectList
        defects={data?.items}
        isLoading={isLoading}
        onAccept={handleAccept}
        onDispute={handleDispute}
        onSubmitResolution={handleSubmitResolution}
        viewMode={viewMode}
      />

      {selectedDefect && (
        <>
          {selectedDefect.status === 'assigned' && !isDisputeModalOpen && (
            <DefectAcceptHandler
              defect={selectedDefect}
              onComplete={() => setSelectedDefect(null)}
            />
          )}
          {isDisputeModalOpen && (
            <DefectListDisputeModal
              defect={selectedDefect}
              onClose={() => {
                setIsDisputeModalOpen(false);
                setSelectedDefect(null);
              }}
            />
          )}
          <SubmitResolutionHandler
            defect={selectedDefect}
            isOpen={isResolutionFormOpen}
            onClose={() => {
              setIsResolutionFormOpen(false);
              setSelectedDefect(null);
            }}
          />
        </>
      )}
    </>
  );
}

function DefectListDisputeModal({
  defect,
  onClose,
}: {
  defect: Defect;
  onClose: () => void;
}) {
  const { dispute, isDisputing } = useDefectActions(defect.id);

  return (
    <InitiateDisputeModal
      isOpen
      onClose={onClose}
      onSubmit={(data) => {
        dispute(data.reason, {
          onSuccess: onClose,
        });
      }}
      defectTitle={defect.title}
      isSubmitting={isDisputing}
    />
  );
}

function DefectAcceptHandler({
  defect,
  onComplete,
}: {
  defect: Defect;
  onComplete: () => void;
}) {
  const { accept, isAccepting } = useDefectActions(defect.id);

  const handleAccept = () => {
    accept(undefined, {
      onSuccess: onComplete,
    });
  };

  if (defect.status !== 'assigned') {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-20 z-30 p-4">
      <div className="mx-auto max-w-md rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] p-4 shadow-lg">
        <p className="mb-3 text-sm text-[rgb(var(--color-text))]">
          Принять дефект "{defect.title}" в работу?
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onComplete} className="flex-1">
            Отмена
          </Button>
          <Button
            variant="success"
            onClick={handleAccept}
            isLoading={isAccepting}
            className="flex-1"
          >
            Принять
          </Button>
        </div>
      </div>
    </div>
  );
}

function SubmitResolutionHandler({
  defect,
  isOpen,
  onClose,
}: {
  defect: Defect;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { submitResolution, isSubmittingResolution } = useDefectActions(defect.id);

  if (defect.status !== 'in_progress') {
    return null;
  }

  return (
    <SubmitResolutionForm
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={(data) => {
        submitResolution(
          {
            comment: data.comment,
            actualCompletionDate: data.actualCompletionDate,
            photoIds: [],
            files: data.files,
          },
          {
            onSuccess: onClose,
          }
        );
      }}
      isSubmitting={isSubmittingResolution}
    />
  );
}
