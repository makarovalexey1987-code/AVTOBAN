import { cn } from '@/shared/lib/cn';
import { Skeleton } from '@/shared/ui';

interface ChartSkeletonProps {
  height?: number | string;
  className?: string;
  variant?: 'bar' | 'pie' | 'line' | 'default';
}

export function ChartSkeleton({
  height = 300,
  className,
  variant = 'default',
}: ChartSkeletonProps) {
  const heightStyle = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      className={cn(
        'rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/65 p-6',
        className
      )}
      style={{ minHeight: heightStyle }}
    >
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-24" />
      </div>

      {variant === 'bar' && <BarChartSkeleton />}
      {variant === 'pie' && <PieChartSkeleton />}
      {variant === 'line' && <LineChartSkeleton />}
      {variant === 'default' && <DefaultChartSkeleton />}
    </div>
  );
}

function BarChartSkeleton() {
  return (
    <div className="flex h-52 items-end justify-between gap-4 px-4">
      {[60, 80, 45, 90, 70, 55, 85].map((h, i) => (
        <Skeleton
          key={i}
          className="w-full rounded-t"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

function PieChartSkeleton() {
  return (
    <div className="flex items-center justify-center py-4">
      <Skeleton className="h-44 w-44 rounded-full" />
      <div className="ml-8 space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2">
            <Skeleton className="h-3 w-3 rounded-full" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

function LineChartSkeleton() {
  return (
    <div className="relative h-52">
      <svg
        className="h-full w-full"
        viewBox="0 0 400 200"
        preserveAspectRatio="none"
      >
        <path
          d="M0,150 Q50,130 100,140 T200,100 T300,120 T400,80"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-secondary-200 dark:text-secondary-700 animate-pulse"
        />
      </svg>
    </div>
  );
}

function DefaultChartSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-2 h-52">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton
            key={i}
            className="w-full rounded-t"
            style={{ height: `${30 + Math.random() * 60}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between px-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-8" />
        ))}
      </div>
    </div>
  );
}
