import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, Spinner } from '@/shared/ui';
import { useTopObjects } from '../hooks';
import type { AnalyticsFilters } from '../types';

interface TopObjectsChartProps {
  filters: AnalyticsFilters;
  limit?: number;
}

export function TopObjectsChart({ filters, limit = 10 }: TopObjectsChartProps) {
  const { data, isLoading, error } = useTopObjects(filters, limit);

  const chartData = data?.map((obj) => ({
    name: obj.name.length > 20 ? `${obj.name.substring(0, 20)}...` : obj.name,
    fullName: obj.name,
    open: obj.open_defects,
    overdue: obj.overdue_defects,
    total: obj.defects_count,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Топ проблемных объектов</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex justify-center items-center h-80">
            <Spinner className="w-8 h-8" />
          </div>
        )}

        {error && (
          <div className="flex justify-center items-center h-80 text-red-500">
            Ошибка загрузки данных
          </div>
        )}

        {chartData && chartData.length > 0 && (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 100, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgb(var(--color-border))"
                  opacity={0.5}
                />
                <XAxis
                  type="number"
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 11 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                  width={100}
                />
                <Tooltip
                  formatter={(value: number) => [value, '']}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
                  contentStyle={{
                    backgroundColor: 'rgb(var(--color-bg))',
                    border: '1px solid rgb(var(--color-border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar
                  dataKey="open"
                  name="Открытые"
                  fill="#3b82f6"
                  stackId="stack"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="overdue"
                  name="Просроченные"
                  fill="#ef4444"
                  stackId="stack"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartData && chartData.length === 0 && (
          <div className="flex justify-center items-center h-80 text-gray-500">
            Нет данных за выбранный период
          </div>
        )}
      </CardContent>
    </Card>
  );
}
