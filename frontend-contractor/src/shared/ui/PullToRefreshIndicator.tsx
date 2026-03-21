import { RefreshCw } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface PullToRefreshIndicatorProps {
  pullDistance: number;
  isRefreshing: boolean;
  threshold?: number;
}

export function PullToRefreshIndicator({
  pullDistance,
  isRefreshing,
  threshold = 80,
}: PullToRefreshIndicatorProps) {
  const progress = Math.min(pullDistance / threshold, 1);
  const isTriggered = progress >= 1;

  if (pullDistance === 0 && !isRefreshing) return null;

  return (
    <div
      className="flex justify-center overflow-hidden transition-all duration-200"
      style={{ height: pullDistance > 0 || isRefreshing ? `${Math.max(pullDistance, isRefreshing ? 40 : 0)}px` : 0 }}
    >
      <div
        className={cn(
          'flex items-center justify-center',
          isRefreshing && 'py-2'
        )}
      >
        <RefreshCw
          className={cn(
            'h-5 w-5 text-[rgb(var(--color-text-secondary))] transition-transform',
            isRefreshing && 'animate-spin',
            isTriggered && !isRefreshing && 'text-[rgb(var(--color-accent))]'
          )}
          style={{
            transform: isRefreshing
              ? undefined
              : `rotate(${progress * 360}deg)`,
          }}
        />
        {isRefreshing && (
          <span className="ml-2 text-sm text-[rgb(var(--color-text-secondary))]">
            Обновление...
          </span>
        )}
      </div>
    </div>
  );
}
