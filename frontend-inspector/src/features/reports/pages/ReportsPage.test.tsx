import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ReportsPage } from './ReportsPage';

vi.mock('../components', () => ({
  ReportBuilder: () => <div data-testid="report-builder">ReportBuilder</div>,
}));

describe('ReportsPage', () => {
  it('renders page title', () => {
    renderWithProviders(<ReportsPage />, { initialEntries: ['/reports'] });
    expect(screen.getByText('Отчеты')).toBeInTheDocument();
  });

  it('renders ReportBuilder', () => {
    renderWithProviders(<ReportsPage />, { initialEntries: ['/reports'] });
    expect(screen.getByTestId('report-builder')).toBeInTheDocument();
  });

  it('renders history link', () => {
    renderWithProviders(<ReportsPage />, { initialEntries: ['/reports'] });
    expect(screen.getByText('История отчетов')).toBeInTheDocument();
  });
});
