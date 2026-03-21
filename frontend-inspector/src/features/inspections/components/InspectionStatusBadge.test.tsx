import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { InspectionStatusBadge } from './InspectionStatusBadge';

describe('InspectionStatusBadge', () => {
  it('renders status name', () => {
    const status = {
      id: 1,
      name: 'Запланирован',
      code: 'PLANNED',
      color: '#3B82F6',
    };
    render(<InspectionStatusBadge status={status} />);
    expect(screen.getByText('Запланирован')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const status = {
      id: 1,
      name: 'Завершен',
      code: 'COMPLETED',
      color: '#22C55E',
    };
    const { container } = render(
      <InspectionStatusBadge status={status} className="custom-class" />
    );
    const badge = container.querySelector('.custom-class');
    expect(badge).toBeInTheDocument();
  });
});
