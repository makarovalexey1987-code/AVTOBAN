import {
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Line,
  ComposedChart,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, Spinner } from '@/shared/ui';
import { useSLACompliance } from '../hooks';
import type { AnalyticsFilters } from '../types';

interface SLAComplianceChartProps {
  filters: AnalyticsFilters;
}

export function SLAComplianceChart({ filters }: SLAComplianceChartProps) {
  const { data, isLoading, error } = useSLACompliance(filters);

  const formatPeriod = (period: string): string => {
    const date = new Date(period);
    return date.toLocaleDateString('ru-RU', { month: 'short', year: '2-digit' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Соблюдение SLA</CardTitle>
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
              <ComposedChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgb(var(--color-border))"
                  opacity={0.5}
                />
                <XAxis
                  dataKey="period"
                  tickFormatter={formatPeriod}
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
                  axisLine={{ stroke: 'rgb(var(--color-border))' }}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  labelFormatter={formatPeriod}
                  formatter={(value: number, name: string) => {
                    if (name === 'Соблюдение SLA') return [`${value.toFixed(1)}%`, name];
                    return [value, name];
                  }}
                  contentStyle={{
                    backgroundColor: 'rgb(var(--color-bg))',
                    border: '1px solid rgb(var(--color-border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="on_time"
                  name="В срок"
                  fill="#22c55e"
                  stackId="stack"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  yAxisId="left"
                  dataKey="late"
                  name="С просрочкой"
                  fill="#ef4444"
                  stackId="stack"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="compliance_rate"
                  name="Соблюдение SLA"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', strokeWidth: 2 }}
                />
              </ComposedChart>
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
