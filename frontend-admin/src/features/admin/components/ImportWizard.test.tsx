import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ImportWizard } from './ImportWizard';

vi.mock('../api', () => ({
  createImportJob: vi.fn(),
  getImportJob: vi.fn(),
  getImportTemplate: vi.fn().mockResolvedValue(new Blob()),
}));

vi.mock('../hooks', () => ({
  useCreateImport: () => ({ mutateAsync: vi.fn().mockResolvedValue({ id: 1 }) }),
  useImportJob: () => ({ data: null }),
  useDownloadImportTemplate: () => ({ mutate: vi.fn() }),
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
});

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('ImportWizard', () => {
  it('renders import type selection', () => {
    render(<ImportWizard />, { wrapper });
    expect(screen.getByText(/объекты/i)).toBeInTheDocument();
    expect(screen.getByText(/дефекты/i)).toBeInTheDocument();
    expect(screen.getByText(/пользователи/i)).toBeInTheDocument();
  });
});
