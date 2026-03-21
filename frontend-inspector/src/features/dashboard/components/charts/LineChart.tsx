import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface LineChartSeries {
  dataKey: string;
  name: string;
  color: string;
}

interface LineChartProps {
  data: Record<string, unknown>[];
  series: LineChartSeries[];
  xAxisKey: string;
  showGrid?: boolean;
  showLegend?: boolean;
  className?: string;
}

export function LineChart({
  data,
  series,
  xAxisKey,
  showGrid = true,
  showLegend = true,
  className,
}: LineChartProps) {
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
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
            <Line
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              name={s.name}
              stroke={s.color}
              strokeWidth={2}
              dot={{ fill: s.color, strokeWidth: 2, r: 3 }}
              activeDot={{ r: 5 }}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
