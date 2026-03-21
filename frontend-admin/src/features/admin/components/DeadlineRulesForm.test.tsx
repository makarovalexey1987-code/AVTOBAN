import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DeadlineRulesForm } from './DeadlineRulesForm';

vi.mock('../api', () => ({
  getDeadlineConfigs: vi.fn().mockResolvedValue([
    {
      id: 'a0000000-0000-0000-0000-000000000001',
      criticality: 'b0000000-0000-0000-0000-000000000002',
      criticality_code: 'MEDIUM',
      response_days: 3,
      resolution_days: 7,
      reminder_days_before: [1, 3],
      escalation_days_after: 2,
    },
  ]),
  updateDeadlineConfig: vi.fn(),
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
});

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('DeadlineRulesForm', () => {
  it('renders and loads deadline configs', async () => {
    render(<DeadlineRulesForm />, { wrapper });
    expect(await screen.findByText(/средняя/i)).toBeInTheDocument();
  });
});
