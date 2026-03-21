import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DefectDeadlineIndicator } from './DefectDeadlineIndicator';

describe('DefectDeadlineIndicator', () => {
  it('renders deadline text for future date', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    render(<DefectDeadlineIndicator deadline={futureDate.toISOString()} />);
    expect(screen.getByText(/осталось/)).toBeInTheDocument();
  });

  it('renders overdue state for past date', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    render(<DefectDeadlineIndicator deadline={pastDate.toISOString()} />);
    expect(screen.getByText(/Просрочено/)).toBeInTheDocument();
  });

  it('renders urgent state for near future', () => {
    const nearFuture = new Date();
    nearFuture.setHours(nearFuture.getHours() + 12);
    render(<DefectDeadlineIndicator deadline={nearFuture.toISOString()} />);
    expect(screen.getByText(/ч\. осталось/)).toBeInTheDocument();
  });
});
