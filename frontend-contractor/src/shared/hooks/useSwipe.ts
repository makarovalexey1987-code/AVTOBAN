import { useState, useCallback, useRef, type TouchEvent } from 'react';

interface SwipeState {
  startX: number;
  startY: number;
  currentX: number;
  isSwiping: boolean;
  crossedThreshold: boolean;
}

interface UseSwipeOptions {
  threshold?: number;
  feedbackThreshold?: number;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onThresholdCross?: () => void;
}

interface UseSwipeReturn {
  offset: number;
  isSwiping: boolean;
  handlers: {
    onTouchStart: (e: TouchEvent) => void;
    onTouchMove: (e: TouchEvent) => void;
    onTouchEnd: () => void;
  };
  reset: () => void;
}

export function useSwipe(options: UseSwipeOptions = {}): UseSwipeReturn {
  const { 
    threshold = 100, 
    feedbackThreshold = 50,
    onSwipeLeft, 
    onSwipeRight,
    onThresholdCross,
  } = options;
  const [offset, setOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const swipeState = useRef<SwipeState>({
    startX: 0,
    startY: 0,
    currentX: 0,
    isSwiping: false,
    crossedThreshold: false,
  });

  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    swipeState.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      currentX: touch.clientX,
      isSwiping: false,
      crossedThreshold: false,
    };
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    const state = swipeState.current;
    const deltaX = touch.clientX - state.startX;
    const deltaY = touch.clientY - state.startY;

    if (!state.isSwiping && Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
      state.isSwiping = true;
      setIsSwiping(true);
    }

    if (state.isSwiping) {
      state.currentX = touch.clientX;
      setOffset(deltaX);

      if (!state.crossedThreshold && Math.abs(deltaX) >= feedbackThreshold) {
        state.crossedThreshold = true;
        onThresholdCross?.();
      }
    }
  }, [feedbackThreshold, onThresholdCross]);

  const handleTouchEnd = useCallback(() => {
    const state = swipeState.current;
    const deltaX = state.currentX - state.startX;

    if (state.isSwiping) {
      if (deltaX < -threshold && onSwipeLeft) {
        onSwipeLeft();
      } else if (deltaX > threshold && onSwipeRight) {
        onSwipeRight();
      }
    }

    setOffset(0);
    setIsSwiping(false);
    swipeState.current = {
      startX: 0,
      startY: 0,
      currentX: 0,
      isSwiping: false,
      crossedThreshold: false,
    };
  }, [threshold, onSwipeLeft, onSwipeRight]);

  const reset = useCallback(() => {
    setOffset(0);
    setIsSwiping(false);
  }, []);

  return {
    offset,
    isSwiping,
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
    reset,
  };
}
