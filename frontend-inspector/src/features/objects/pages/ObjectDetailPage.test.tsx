import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ObjectDetailPage } from './ObjectDetailPage';
import { mockObject } from '@/test/mocks/data';

const mockUseObject = vi.fn();
const mockArchive = vi.fn();
const mockRestore = vi.fn();

vi.mock('../hooks', () => ({
  useObject: (...args: unknown[]) => mockUseObject(...args),
  useArchiveObject: () => ({ mutate: mockArchive, isPending: false }),
  useRestoreObject: () => ({ mutate: mockRestore, isPending: false }),
}));

vi.mock('../api', () => ({
  objectsApi: {
    exportObject: vi.fn().mockResolvedValue(new Blob()),
  },
}));

describe('ObjectDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseObject.mockReturnValue({
      data: mockObject,
      isLoading: false,
      error: null,
    });
  });

  it('renders object info', () => {
    renderWithProviders(<ObjectDetailPage />, { initialEntries: ['/objects/1'] });
    expect(screen.getByText('Объект А')).toBeInTheDocument();
    expect(screen.getByText(/OBJ-001/)).toBeInTheDocument();
    expect(screen.getByText(/Здание/)).toBeInTheDocument();
  });

  it('shows tabs', () => {
    renderWithProviders(<ObjectDetailPage />, { initialEntries: ['/objects/1'] });
    expect(screen.getByText('Информация')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /подрядчики/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /дефекты/i })).toBeInTheDocument();
    expect(screen.getByText('История')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    mockUseObject.mockReturnValue({ data: null, isLoading: true, error: null });
    renderWithProviders(<ObjectDetailPage />, { initialEntries: ['/objects/1'] });
    expect(screen.queryByText('Объект А')).not.toBeInTheDocument();
  });

  it('shows error state when object not found', () => {
    mockUseObject.mockReturnValue({ data: null, isLoading: false, error: new Error('Not found') });
    renderWithProviders(<ObjectDetailPage />, { initialEntries: ['/objects/999'] });
    expect(screen.getByText('Объект не найден')).toBeInTheDocument();
    expect(screen.getByText('Вернуться к списку')).toBeInTheDocument();
  });

  it('shows create defect button linking to defects/new', () => {
    renderWithProviders(<ObjectDetailPage />, { initialEntries: ['/objects/1'] });
    const createBtn = screen.getByTestId('object-create-defect-btn');
    expect(createBtn).toBeInTheDocument();
    expect(createBtn.closest('a')).toHaveAttribute('href', '/defects/new?object=1');
  });

  it('opens archive modal when archive button clicked', () => {
    renderWithProviders(<ObjectDetailPage />, { initialEntries: ['/objects/1'] });
    fireEvent.click(screen.getByRole('button', { name: /в архив/i }));
    expect(screen.getByText('Архивирование объекта')).toBeInTheDocument();
    expect(screen.getByText(/вы уверены/i)).toBeInTheDocument();
  });
});
