import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skeleton, SkeletonText, SkeletonCard } from './Skeleton';

describe('Skeleton', () => {
  it('renders', () => {
    const { container } = render(<Skeleton />);
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });
});

describe('SkeletonText', () => {
  it('renders default 3 lines', () => {
    const { container } = render(<SkeletonText />);
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(3);
  });

  it('renders custom number of lines', () => {
    const { container } = render(<SkeletonText lines={5} />);
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(5);
  });
});

describe('SkeletonCard', () => {
  it('renders', () => {
    const { container } = render(<SkeletonCard />);
    expect(container.querySelector('.rounded-xl')).toBeInTheDocument();
  });
});
