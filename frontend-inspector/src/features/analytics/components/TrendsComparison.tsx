import { Card, CardHeader, CardTitle, CardContent, Spinner } from '@/shared/ui';
import { useTrends } from '../hooks';
import type { AnalyticsFilters, TrendsData } from '../types';

interface TrendsComparisonProps {
  filters: AnalyticsFilters;
}

const METRIC_LABELS: Record<string, string> = {
  total_defects: 'Всего дефектов',
  new_defects: 'Новых дефектов',
  closed_defects: 'Закрыто дефектов',
  overdue_defects: 'Просроченных',
  avg_resolution_time: 'Ср. время устранения (дн.)',
  sla_compliance: 'Соблюдение SLA (%)',
};

export function TrendsComparison({ filters }: TrendsComparisonProps) {
  const { data, isLoading, error } = useTrends(filters);

  const getTrendIcon = (trend: TrendsData['trend'], metric: string): string => {
    const isPositiveMetric = ['closed_defects', 'sla_compliance'].includes(metric);
    const isNegativeMetric = ['overdue_defects', 'avg_resolution_time'].includes(metric);

    if (trend === 'stable') return '';

    if (isPositiveMetric) {
      return trend === 'up' ? '+' : '-';
    }
    if (isNegativeMetric) {
      return trend === 'up' ? '+' : '-';
    }
    return trend === 'up' ? '+' : '-';
  };

  const getTrendColor = (trend: TrendsData['trend'], metric: string): string => {
    const isPositiveMetric = ['closed_defects', 'sla_compliance'].includes(metric);
    const isNegativeMetric = ['overdue_defects', 'avg_resolution_time'].includes(metric);

    if (trend === 'stable') return 'text-gray-500';

    if (isPositiveMetric) {
      return trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
    }
    if (isNegativeMetric) {
      return trend === 'up' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400';
    }
    return trend === 'up' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400';
  };

  const formatValue = (value: number, metric: string): string => {
    if (metric === 'sla_compliance') return `${value.toFixed(1)}%`;
    if (metric === 'avg_resolution_time') return value.toFixed(1);
    return value.toLocaleString('ru-RU');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Тренды (сравнение с предыдущим периодом)</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex justify-center items-center h-48">
            <Spinner className="w-8 h-8" />
          </div>
        )}

        {error && (
          <div className="flex justify-center items-center h-48 text-red-500">
            Ошибка загрузки данных
          </div>
        )}

        {data && data.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {data.map((trend) => (
              <div
                key={trend.metric}
                className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  {METRIC_LABELS[trend.metric] || trend.metric}
                </p>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatValue(trend.current_value, trend.metric)}
                  </span>
                  {trend.trend !== 'stable' && (
                    <span className={`text-sm font-medium ${getTrendColor(trend.trend, trend.metric)}`}>
                      {getTrendIcon(trend.trend, trend.metric)}
                      {Math.abs(trend.change_percent).toFixed(1)}%
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  Было: {formatValue(trend.previous_value, trend.metric)}
                </p>
              </div>
            ))}
          </div>
        )}

        {data && data.length === 0 && (
          <div className="flex justify-center items-center h-48 text-gray-500">
            Нет данных за выбранный период
          </div>
        )}
      </CardContent>
    </Card>
  );
}
