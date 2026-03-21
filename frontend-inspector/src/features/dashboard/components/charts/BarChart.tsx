import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface BarChartSeries {
  dataKey: string;
  name: string;
  color: string;
}

interface BarChartProps {
  data: Record<string, unknown>[];
  series: BarChartSeries[];
  xAxisKey: string;
  showGrid?: boolean;
  showLegend?: boolean;
  stacked?: boolean;
  className?: string;
}

export function BarChart({
  data,
  series,
  xAxisKey,
  showGrid = true,
  showLegend = true,
  stacked = false,
  className,
}: BarChartProps) {
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgb(var(--color-border))"
              opacity={0.5}
            />
          )}
          <XAxis
            dataKey={xAxisKey}
            tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
            axisLine={{ stroke: 'rgb(var(--color-border))' }}
            tickLine={{ stroke: 'rgb(var(--color-border))' }}
          />
          <YAxis
            tick={{ fill: 'rgb(var(--color-text-secondary))', fontSize: 12 }}
            axisLine={{ stroke: 'rgb(var(--color-border))' }}
            tickLine={{ stroke: 'rgb(var(--color-border))' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgb(var(--color-bg))',
              border: '1px solid rgb(var(--color-border))',
              borderRadius: '8px',
              color: 'rgb(var(--color-text))',
            }}
          />
          {showLegend && (
            <Legend
              formatter={(value) => (
                <span style={{ color: 'rgb(var(--color-text))' }}>{value}</span>
              )}
            />
          )}
          {series.map((s) => (
            <Bar
              key={s.dataKey}
              dataKey={s.dataKey}
              name={s.name}
              fill={s.color}
              stackId={stacked ? 'stack' : undefined}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
