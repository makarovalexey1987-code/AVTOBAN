import { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { CollapsibleCard, Skeleton } from '@/shared/ui';
import { LineChart } from '../charts';
import type { DefectsDynamicsItem, DynamicsPeriod } from '../../types';

interface DefectsDynamicsWidgetProps {
  data?: DefectsDynamicsItem[];
  isLoading?: boolean;
  onPeriodChange?: (period: DynamicsPeriod) => void;
}

const periods: { value: DynamicsPeriod; label: string }[] = [
  { value: '7d', label: '7 дней' },
  { value: '30d', label: '30 дней' },
  { value: '90d', label: '90 дней' },
  { value: '1y', label: 'Год' },
];

export function DefectsDynamicsWidget({
  data,
  isLoading,
  onPeriodChange,
}: DefectsDynamicsWidgetProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<DynamicsPeriod>('30d');

  const handlePeriodChange = (period: DynamicsPeriod) => {
    setSelectedPeriod(period);
    onPeriodChange?.(period);
  };

  const chartData =
    data
      ?.filter((item) => item.date && !Number.isNaN(new Date(item.date).getTime()))
      ?.map((item) => ({
        date: new Date(item.date).toLocaleDateString('ru-RU', {
          day: '2-digit',
          month: '2-digit',
        }),
        created: item.created,
        closed: item.closed,
      })) ?? [];

  const series = [
    { dataKey: 'created', name: 'Создано', color: '#ef4444' },
    { dataKey: 'closed', name: 'Закрыто', color: '#22c55e' },
  ];

  if (isLoading) {
    return (
      <CollapsibleCard
        id="defectsDynamics"
        title="Динамика дефектов"
        icon={<TrendingUp className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />}
        defaultOpen={false}
        className="h-full"
      >
        <div className="h-64">
          <Skeleton className="h-full w-full" />
        </div>
      </CollapsibleCard>
    );
  }

  return (
    <CollapsibleCard
      id="defectsDynamics"
      title="Динамика дефектов"
      icon={<TrendingUp className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />}
      defaultOpen={false}
      className="flex h-full flex-col"
    >
      <div className="mb-3 flex gap-1">
        {periods.map((period) => (
          <button
            key={period.value}
            onClick={() => handlePeriodChange(period.value)}
            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              selectedPeriod === period.value
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-bg-secondary))]'
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>
      <div className="min-h-[200px] flex-1">
        {chartData.length > 0 ? (
          <LineChart
            data={chartData}
            series={series}
            xAxisKey="date"
            className="h-full"
          />
        ) : (
          <div className="flex h-full min-h-[200px] items-center justify-center text-[rgb(var(--color-text-secondary))]">
            Нет данных за выбранный период
          </div>
        )}
      </div>
    </CollapsibleCard>
  );
}
