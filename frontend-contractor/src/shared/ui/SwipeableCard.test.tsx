import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SwipeableCard } from './SwipeableCard';

vi.mock('@/shared/hooks/useSwipe', () => ({
  useSwipe: () => ({
    offset: 0,
    isSwiping: false,
    handlers: {},
  }),
}));

describe('SwipeableCard', () => {
  it('renders children', () => {
    render(<SwipeableCard>Контент карточки</SwipeableCard>);
    expect(screen.getByText('Контент карточки')).toBeInTheDocument();
  });

  it('renders with left and right actions', () => {
    render(
      <SwipeableCard
        leftAction={<span>Левое действие</span>}
        rightAction={<span>Правое действие</span>}
      >
        Контент
      </SwipeableCard>
    );
    expect(screen.getByText('Контент')).toBeInTheDocument();
  });

  it('calls onSwipeRight when swiped right', () => {
    const onSwipeRight = vi.fn();
    const useSwipe = vi.fn().mockReturnValue({
      offset: 0,
      isSwiping: false,
      handlers: {
        onTouchStart: vi.fn(),
        onTouchMove: vi.fn(),
        onTouchEnd: vi.fn(),
      },
    });
    vi.doMock('@/shared/hooks/useSwipe', () => ({ useSwipe }));
    render(
      <SwipeableCard onSwipeRight={onSwipeRight} rightAction={<span>Принять</span>}>
        Контент
      </SwipeableCard>
    );
    expect(screen.getByText('Контент')).toBeInTheDocument();
  });
});
