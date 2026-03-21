import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, Spinner } from '@/shared/ui';
import { useCategoryDistribution } from '../hooks';
import type { AnalyticsFilters } from '../types';

interface CategoryDistributionChartProps {
  filters: AnalyticsFilters;
}

export function CategoryDistributionChart({ filters }: CategoryDistributionChartProps) {
  const { data, isLoading, error } = useCategoryDistribution(filters);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Распределение по категориям</CardTitle>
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
              <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgb(var(--color-border))"
                  opacity={0.5}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 11 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                />
                <Tooltip
                  formatter={(value: number, _name: string, props: { payload?: { percentage?: number } }) => [
                    `${value}${props.payload?.percentage != null ? ` (${props.payload.percentage.toFixed(1)}%)` : ''}`,
                    'Количество',
                  ]}
                  contentStyle={{
                    backgroundColor: 'rgb(var(--color-bg))',
                    border: '1px solid rgb(var(--color-border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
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
