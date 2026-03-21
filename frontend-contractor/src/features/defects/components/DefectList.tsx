import { AlertTriangle } from 'lucide-react';
import { SkeletonCard, EmptyState } from '@/shared/ui';
import { DefectCard } from './DefectCard';
import { DefectTableHeader } from './DefectTableHeader';
import type { Defect } from '@/shared/types/defect';

const CARDS_GRID_CLASS = 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4';

interface DefectListProps {
  defects?: Defect[];
  isLoading?: boolean;
  onAccept?: (defect: Defect) => void;
  onDispute?: (defect: Defect) => void;
  onSubmitResolution?: (defect: Defect) => void;
  showSwipeActions?: boolean;
  viewMode?: 'cards' | 'table';
}

export function DefectList({
  defects = [],
  isLoading,
  onAccept,
  onDispute,
  onSubmitResolution,
  showSwipeActions = true,
  viewMode = 'cards',
}: DefectListProps) {
  if (isLoading) {
    if (viewMode === 'table') {
      return (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      );
    }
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

  if (defects.length === 0) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-12 w-12" />}
        title="Дефекты не найдены"
        description="Нет дефектов, соответствующих выбранным условиям"
      />
    );
  }

  if (viewMode === 'table') {
    return (
      <div className="space-y-3">
        {defects.length > 0 && <DefectTableHeader />}
        {defects.map((defect, index) => (
          <DefectCard
            key={defect.id}
            defect={defect}
            compact
            rowNumber={index + 1}
            onAccept={onAccept ? () => onAccept(defect) : undefined}
            onDispute={onDispute ? () => onDispute(defect) : undefined}
            onSubmitResolution={onSubmitResolution ? () => onSubmitResolution(defect) : undefined}
            showSwipeActions={false}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={CARDS_GRID_CLASS}>
      {defects.map((defect, index) => (
        <div key={defect.id} className="min-w-0 h-full">
          <DefectCard
            defect={defect}
            layout="grid"
            rowNumber={index + 1}
            onAccept={onAccept ? () => onAccept(defect) : undefined}
            onDispute={onDispute ? () => onDispute(defect) : undefined}
            onSubmitResolution={onSubmitResolution ? () => onSubmitResolution(defect) : undefined}
            showSwipeActions={showSwipeActions}
          />
        </div>
      ))}
    </div>
  );
}
