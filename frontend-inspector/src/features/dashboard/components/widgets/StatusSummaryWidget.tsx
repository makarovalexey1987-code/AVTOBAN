import { useNavigate } from 'react-router-dom';
import { CollapsibleCard, Skeleton } from '@/shared/ui';
import { PieChart } from '../charts';
import type { StatusSummaryItem } from '../../types';

interface StatusSummaryWidgetProps {
  data?: StatusSummaryItem[];
  isLoading?: boolean;
  totalDefects?: number;
}

export function StatusSummaryWidget({
  data,
  isLoading,
  totalDefects = 0,
}: StatusSummaryWidgetProps) {
  const navigate = useNavigate();

  const chartData =
    data?.map((item) => ({
      name: item.status,
      value: item.count,
      color: item.color,
    })) ?? [];

  const handleClick = () => {
    navigate('/defects');
  };

  if (isLoading) {
    return (
      <CollapsibleCard
        id="statusSummary"
        title="Распределение по статусам"
        badge={totalDefects}
        defaultOpen={true}
        className="h-full"
      >
        <div className="flex h-64 items-center justify-center">
          <Skeleton className="h-40 w-40 rounded-full" />
        </div>
      </CollapsibleCard>
    );
  }

  return (
    <CollapsibleCard
      id="statusSummary"
      title="Распределение по статусам"
      badge={totalDefects}
      defaultOpen={true}
      onClick={handleClick}
      className="h-full"
    >
      <div className="h-64">
        {chartData.length > 0 ? (
          <PieChart data={chartData} className="h-full" />
        ) : (
          <div className="flex h-full items-center justify-center text-[rgb(var(--color-text-secondary))]">
            Нет данных
          </div>
        )}
      </div>
    </CollapsibleCard>
  );
}
