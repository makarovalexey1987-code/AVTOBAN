import { useNavigate } from 'react-router-dom';
import { Clock, ChevronRight } from 'lucide-react';
import { CollapsibleCard, Badge, Skeleton } from '@/shared/ui';
import { formatDate, pluralize } from '@/shared/lib/formatters';
import type { DefectSummary } from '../../types';

interface AwaitingResponseWidgetProps {
  data?: DefectSummary[];
  isLoading?: boolean;
}

export function AwaitingResponseWidget({ data, isLoading }: AwaitingResponseWidgetProps) {
  const navigate = useNavigate();

  const handleDefectClick = (id: number | string) => {
    navigate(`/defects/${id}`);
  };

  const handleViewAll = () => {
    navigate('/defects?filter=awaiting-response');
  };

  if (isLoading) {
    return (
      <CollapsibleCard
        id="awaitingResponse"
        title="Ожидают реакции"
        icon={<Clock className="h-5 w-5 text-warning-500" />}
        defaultOpen={false}
        className="h-full"
      >
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </CollapsibleCard>
    );
  }

  const count = data?.length ?? 0;
  const nearestDeadline =
    data?.length &&
    data
      .filter((d) => d.deadline)
      .sort(
        (a, b) =>
          new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime()
      )[0];
  const collapsedMeta =
    count > 0
      ? nearestDeadline
        ? `${count} дефектов, до ${formatDate(nearestDeadline.deadline!)}`
        : `${count} ${pluralize(count, ['дефект', 'дефекта', 'дефектов'])}`
      : 'Нет дефектов, ожидающих реакции';

  return (
    <CollapsibleCard
      id="awaitingResponse"
      title="Ожидают реакции"
      icon={<Clock className="h-5 w-5 text-warning-500" />}
      badge={data?.length}
      collapsedMeta={collapsedMeta}
      defaultOpen={false}
      className="flex h-full flex-col"
    >
      <div className="flex flex-1 flex-col overflow-auto">
        {data && data.length > 0 ? (
          <div className="space-y-2">
            {data.map((defect) => (
              <div
                key={defect.id}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-3 transition-colors hover:bg-[rgb(var(--color-bg-secondary))]"
                onClick={() => handleDefectClick(defect.id)}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[rgb(var(--color-text))]">
                      {defect.code}
                    </span>
                    <Badge
                      style={{
                        backgroundColor: defect.criticality_color,
                        color: '#fff',
                      }}
                    >
                      {defect.criticality}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-sm text-[rgb(var(--color-text-secondary))]">
                    {defect.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[rgb(var(--color-text-secondary))]">
                    {defect.object_name}
                  </p>
                </div>
                <div className="ml-3 flex items-center gap-2">
                  {defect.deadline && (
                    <span className="whitespace-nowrap text-xs text-[rgb(var(--color-text-secondary))]">
                      до {formatDate(defect.deadline)}
                    </span>
                  )}
                  <ChevronRight className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-[120px] items-center justify-center text-[rgb(var(--color-text-secondary))]">
            Нет дефектов, ожидающих реакции
          </div>
        )}
      </div>
      {data && data.length > 0 && (
        <div className="mt-3 border-t border-[rgb(var(--color-border))] pt-3">
          <button
            onClick={handleViewAll}
            className="w-full text-center text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Показать все
          </button>
        </div>
      )}
    </CollapsibleCard>
  );
}
