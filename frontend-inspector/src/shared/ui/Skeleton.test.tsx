import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Skeleton, SkeletonText, SkeletonCard, SkeletonTable } from './Skeleton';

describe('Skeleton', () => {
  it('renders div with pulse animation', () => {
    const { container } = renderWithProviders(
      <Skeleton className="h-4 w-20" />
    );
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveClass('animate-pulse');
  });
});

describe('SkeletonText', () => {
  it('renders default 3 lines', () => {
    const { container } = renderWithProviders(<SkeletonText />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThanOrEqual(3);
  });

  it('renders custom number of lines', () => {
    const { container } = renderWithProviders(<SkeletonText lines={5} />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThanOrEqual(5);
  });
});

describe('SkeletonCard', () => {
  it('renders card structure', () => {
    const { container } = renderWithProviders(<SkeletonCard />);
    expect(container.firstChild).toBeInTheDocument();
  });
});

describe('SkeletonTable', () => {
  it('renders table skeleton with default rows and cols', () => {
    const { container } = renderWithProviders(<SkeletonTable />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders with custom rows and cols', () => {
    const { container } = renderWithProviders(<SkeletonTable rows={10} cols={6} />);
    expect(container.firstChild).toBeInTheDocument();
  });
});
