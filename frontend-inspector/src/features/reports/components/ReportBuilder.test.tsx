import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ReportBuilder } from './ReportBuilder';

const mockMutateAsync = vi.fn();

vi.mock('../hooks', () => ({
  useGenerateReport: () => ({
    mutateAsync: (...args: unknown[]) => mockMutateAsync(...args),
    mutate: vi.fn(),
    isPending: false,
  }),
  useReportStatus: () => ({ data: null }),
}));

describe('ReportBuilder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMutateAsync.mockResolvedValue({ id: 1 });
  });

  it('renders constructor title', () => {
    renderWithProviders(<ReportBuilder />);
    expect(screen.getByText('Конструктор отчетов')).toBeInTheDocument();
  });

  it('renders report types', () => {
    renderWithProviders(<ReportBuilder />);
    expect(screen.getByText('Реестр дефектов')).toBeInTheDocument();
    expect(screen.getByText('Сводка по статусам')).toBeInTheDocument();
  });

  it('navigates to filters step when Далее clicked', () => {
    renderWithProviders(<ReportBuilder />);
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    expect(screen.getByText('Фильтры отчета')).toBeInTheDocument();
  });

  it('calls mutateAsync when generate clicked', async () => {
    renderWithProviders(<ReportBuilder />);
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    fireEvent.click(screen.getByRole('button', { name: /сгенерировать отчет/i }));
    await waitFor(() => expect(mockMutateAsync).toHaveBeenCalled());
    expect(mockMutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'defects', format: 'XLSX' })
    );
  });
});
