import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, Spinner } from '@/shared/ui';
import { useDefectsDynamics } from '../hooks';
import type { AnalyticsFilters } from '../types';

interface DefectsDynamicsChartProps {
  filters: AnalyticsFilters;
}

export function DefectsDynamicsChart({ filters }: DefectsDynamicsChartProps) {
  const { data, isLoading, error } = useDefectsDynamics(filters);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Динамика дефектов</CardTitle>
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

        {data && data.length > 0 && (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgb(var(--color-border))"
                  opacity={0.5}
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                />
                <YAxis
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                />
                <Tooltip
                  labelFormatter={formatDate}
                  contentStyle={{
                    backgroundColor: 'rgb(var(--color-bg))',
                    border: '1px solid rgb(var(--color-border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="created"
                  name="Создано"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="closed"
                  name="Закрыто"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="in_progress"
                  name="В работе"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {data && data.length === 0 && (
          <div className="flex justify-center items-center h-64 text-gray-500">
            Нет данных за выбранный период
          </div>
        )}
      </CardContent>
    </Card>
  );
}
