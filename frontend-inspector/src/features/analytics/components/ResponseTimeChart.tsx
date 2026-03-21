import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, Spinner } from '@/shared/ui';
import { useResponseTimeStats } from '../hooks';
import type { AnalyticsFilters } from '../types';

interface ResponseTimeChartProps {
  filters: AnalyticsFilters;
}

export function ResponseTimeChart({ filters }: ResponseTimeChartProps) {
  const { data, isLoading, error } = useResponseTimeStats(filters);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Время реакции</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex justify-center items-center h-64">
            <Spinner className="w-8 h-8" />
          </div>
        )}

        {error && (
          <div className="flex justify-center items-center h-64 text-red-500">
            Ошибка загрузки данных
          </div>
        )}

        {data && (
          <>
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Среднее</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {(data.avg_hours ?? 0).toFixed(1)} ч
                </p>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Медиана</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {(data.median_hours ?? 0).toFixed(1)} ч
                </p>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Минимум</p>
                <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                  {(data.min_hours ?? 0).toFixed(1)} ч
                </p>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Максимум</p>
                <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                  {(data.max_hours ?? 0).toFixed(1)} ч
                </p>
              </div>
            </div>

            {Array.isArray(data.distribution) && data.distribution.length > 0 && (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.distribution} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgb(var(--color-border))"
                      opacity={0.5}
                    />
                    <XAxis
                      dataKey="range"
                      tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 11 }}
                      axisLine={{ stroke: 'rgb(var(--color-border))' }}
                    />
                    <YAxis
                      tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
                      axisLine={{ stroke: 'rgb(var(--color-border))' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgb(var(--color-bg))',
                        border: '1px solid rgb(var(--color-border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="count" name="Количество" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
