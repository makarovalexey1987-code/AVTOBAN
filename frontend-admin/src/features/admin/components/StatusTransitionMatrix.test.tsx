import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusTransitionMatrix } from './StatusTransitionMatrix';

vi.mock('../api', () => ({
  getStatusTransitions: vi.fn().mockResolvedValue([
    {
      id: 1,
      from_status: 'detected',
      to_status: 'confirmed',
      allowed_roles: ['inspector'],
      requires_comment: false,
      is_active: true,
    },
  ]),
  updateStatusTransition: vi.fn(),
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
});

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('StatusTransitionMatrix', () => {
  it('renders and loads transitions', async () => {
    render(<StatusTransitionMatrix />, { wrapper });
    expect(await screen.findByText(/матрица переходов/i)).toBeInTheDocument();
  });
});
