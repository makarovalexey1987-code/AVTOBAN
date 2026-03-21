import { type ReactNode, useCallback } from 'react';
import { cn } from '@/shared/lib/cn';
import { useSwipe } from '@/shared/hooks/useSwipe';

interface SwipeableCardProps {
  children: ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  leftAction?: ReactNode;
  rightAction?: ReactNode;
  className?: string;
  /** Merged onto the sliding content wrapper (e.g. flex-1 min-h-0 for grid tiles). */
  contentClassName?: string;
  disabled?: boolean;
  enableHaptic?: boolean;
}

function triggerHapticFeedback(intensity: 'light' | 'medium' = 'light') {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    const duration = intensity === 'light' ? 10 : 25;
    navigator.vibrate(duration);
  }
}

export function SwipeableCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftAction,
  rightAction,
  className,
  contentClassName,
  disabled = false,
  enableHaptic = false,
}: SwipeableCardProps) {
  const threshold = 80;
  const feedbackThreshold = 50;

  const handleSwipeLeft = useCallback(() => {
    if (enableHaptic) triggerHapticFeedback('medium');
    onSwipeLeft?.();
  }, [enableHaptic, onSwipeLeft]);

  const handleSwipeRight = useCallback(() => {
    if (enableHaptic) triggerHapticFeedback('medium');
    onSwipeRight?.();
  }, [enableHaptic, onSwipeRight]);

  const { offset, isSwiping, handlers } = useSwipe({
    threshold,
    onSwipeLeft: disabled ? undefined : handleSwipeLeft,
    onSwipeRight: disabled ? undefined : handleSwipeRight,
    onThresholdCross: enableHaptic ? () => triggerHapticFeedback('light') : undefined,
    feedbackThreshold,
  });

  const showLeftAction = offset > 30 && rightAction;
  const showRightAction = offset < -30 && leftAction;
  
  const swipeProgress = Math.min(Math.abs(offset) / threshold, 1);
  const isNearThreshold = Math.abs(offset) >= feedbackThreshold;

  return (
    <div className={cn('relative overflow-hidden rounded-xl touch-manipulation', className)}>
      {rightAction && (
        <div
          className={cn(
            'absolute inset-y-0 left-0 flex items-center justify-center px-4 transition-all duration-150',
            showLeftAction ? 'opacity-100' : 'opacity-0',
            isNearThreshold && offset > 0 ? 'bg-success-600' : 'bg-success-500'
          )}
          style={{ 
            width: Math.max(Math.abs(offset), 0),
            transform: isNearThreshold && offset > 0 ? 'scale(1.02)' : 'scale(1)',
          }}
        >
          <div className={cn(
            'transition-transform duration-150',
            isNearThreshold && offset > 0 && 'scale-110'
          )}>
            {rightAction}
          </div>
        </div>
      )}

      {leftAction && (
        <div
          className={cn(
            'absolute inset-y-0 right-0 flex items-center justify-center px-4 transition-all duration-150',
            showRightAction ? 'opacity-100' : 'opacity-0',
            isNearThreshold && offset < 0 ? 'bg-warning-600' : 'bg-warning-500'
          )}
          style={{ 
            width: Math.max(Math.abs(offset), 0),
            transform: isNearThreshold && offset < 0 ? 'scale(1.02)' : 'scale(1)',
          }}
        >
          <div className={cn(
            'transition-transform duration-150',
            isNearThreshold && offset < 0 && 'scale-110'
          )}>
            {leftAction}
          </div>
        </div>
      )}

      <div
        className={cn(
          'relative bg-[rgb(var(--color-bg))] touch-manipulation',
          !isSwiping && 'transition-transform duration-200',
          isSwiping && swipeProgress > 0.3 && 'shadow-lg',
          contentClassName
        )}
        style={{
          transform: disabled ? 'none' : `translateX(${offset}px)`,
        }}
        {...(disabled ? {} : handlers)}
      >
        {children}
      </div>
    </div>
  );
}
