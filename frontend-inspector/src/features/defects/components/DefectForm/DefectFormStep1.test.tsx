import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DefectFormStep1 } from './DefectFormStep1';

const mockGet = vi.fn();
vi.mock('@/shared/api', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
  },
}));

vi.mock('@/features/objects/hooks', () => ({
  useContractors: () => ({
    data: [
      { id: 1, name: 'Подрядчик 1' },
      { id: 2, name: 'Подрядчик 2' },
    ],
  }),
}));

const defaultStep1Props = {
  objectId: undefined as number | string | undefined,
  location: '',
  contractorId: undefined as number | undefined,
  onObjectChange: vi.fn(),
  onLocationChange: vi.fn(),
  onContractorChange: vi.fn(),
};

describe('DefectFormStep1', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({
      results: [
        { id: 1, name: 'Объект А', address: 'ул. Тестовая, 1' },
        { id: 2, name: 'Объект Б', address: 'ул. Другая, 2' },
      ],
    });
  });

  it('shows spinner while loading', () => {
    mockGet.mockImplementation(() => new Promise(() => {}));
    renderWithProviders(
      <DefectFormStep1
        objectId={undefined}
        location=""
        contractorId={undefined}
        onObjectChange={vi.fn()}
        onLocationChange={vi.fn()}
        onContractorChange={vi.fn()}
      />
    );
    expect(screen.getByRole('status', { name: /загрузка/i })).toBeInTheDocument();
  });

  it('renders object list after load', async () => {
    renderWithProviders(
      <DefectFormStep1
        objectId={undefined}
        location=""
        contractorId={undefined}
        onObjectChange={vi.fn()}
        onLocationChange={vi.fn()}
        onContractorChange={vi.fn()}
      />
    );
    expect(await screen.findByText('Объект А')).toBeInTheDocument();
    expect(screen.getByText('Объект Б')).toBeInTheDocument();
  });

  it('calls onObjectChange when object clicked', async () => {
    const onObjectChange = vi.fn();
    renderWithProviders(
      <DefectFormStep1
        objectId={undefined}
        location=""
        contractorId={undefined}
        onObjectChange={onObjectChange}
        onLocationChange={vi.fn()}
        onContractorChange={vi.fn()}
      />
    );
    await screen.findByText('Объект А');
    fireEvent.click(screen.getByText('Объект А'));
    expect(onObjectChange).toHaveBeenCalledWith(1, 'Объект А');
  });

  it('filters objects by search', async () => {
    renderWithProviders(
      <DefectFormStep1
        objectId={undefined}
        location=""
        contractorId={undefined}
        onObjectChange={vi.fn()}
        onLocationChange={vi.fn()}
        onContractorChange={vi.fn()}
      />
    );
    await screen.findByText('Объект А');
    const searchInput = screen.getByPlaceholderText('Поиск объекта...');
    fireEvent.change(searchInput, { target: { value: 'Другая' } });
    expect(screen.getByText('Объект Б')).toBeInTheDocument();
    expect(screen.queryByText('Объект А')).not.toBeInTheDocument();
  });

  it('shows location / road address input', async () => {
    renderWithProviders(
      <DefectFormStep1
        objectId={undefined}
        location="Этаж 2"
        contractorId={undefined}
        onObjectChange={vi.fn()}
        onLocationChange={vi.fn()}
        onContractorChange={vi.fn()}
      />
    );
    await screen.findByText('Объект А');
    expect(screen.getByDisplayValue('Этаж 2')).toBeInTheDocument();
    expect(screen.getByText('Местоположение / дорожная адресация')).toBeInTheDocument();
  });
});
