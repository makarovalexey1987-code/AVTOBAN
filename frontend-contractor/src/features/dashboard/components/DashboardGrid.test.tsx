import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DashboardGrid } from './DashboardGrid';

describe('DashboardGrid', () => {
  it('renders children', () => {
    render(
      <DashboardGrid>
        <div>Child content</div>
      </DashboardGrid>
    );
    expect(screen.getByText('Child content')).toBeInTheDocument();
  });
});
