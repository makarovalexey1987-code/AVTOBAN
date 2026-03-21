import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticipationDeadline } from './ParticipationDeadline';

describe('ParticipationDeadline', () => {
  it('renders deadline text for future date', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    render(<ParticipationDeadline deadline={futureDate.toISOString()} />);
    expect(screen.getByText(/Подтвердить до:/)).toBeInTheDocument();
  });

  it('renders with custom className', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    const { container } = render(
      <ParticipationDeadline deadline={futureDate.toISOString()} className="custom-class" />
    );
    expect(container.querySelector('.custom-class')).toBeInTheDocument();
  });
});
