import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuditLogViewer } from './AuditLogViewer';

vi.mock('../api', () => ({
  getAuditLogs: vi.fn().mockResolvedValue({
    results: [
      {
        id: 1,
        action: 'CREATE',
        entity_type: 'User',
        entity_id: 1,
        entity_repr: 'User 1',
        changes: {},
        created_at: '2025-01-15T10:00:00Z',
      },
    ],
    count: 1,
  }),
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('AuditLogViewer', () => {
  it('renders and loads audit logs', async () => {
    render(<AuditLogViewer />, { wrapper });
    expect(await screen.findByText('CREATE')).toBeInTheDocument();
  });
});
