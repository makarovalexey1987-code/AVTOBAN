import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DefectForm } from './index';
const mockGet = vi.fn();
const mockMutateAsync = vi.fn();

vi.mock('@/shared/api', () => ({
  apiClient: { get: (...args: unknown[]) => mockGet(...args) },
}));

vi.mock('../../hooks', () => ({
  useCreateDefect: () => ({
    mutateAsync: (...args: unknown[]) => mockMutateAsync(...args),
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
  }),
  useUploadMedia: () => ({
    mutateAsync: vi.fn().mockResolvedValue([]),
    mutate: vi.fn(),
    isPending: false,
  }),
  useDefect: () => ({ data: null }),
  useTemplates: () => ({ data: [] }),
  useCategories: () => ({ data: [{ id: 1, name: 'Кат', code: 'C' }] }),
  useCriticalities: () => ({
    data: [{ id: 1, name: 'Высокая', code: 'HIGH', color: '#EF4444', response_days: 3, resolution_days: 14 }],
  }),
  useCheckDuplicates: () => ({ data: null, isLoading: false }),
}));

vi.mock('@/shared/hooks', () => ({ useMediaQuery: () => false }));

describe('DefectForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockGet.mockResolvedValue({ results: [{ id: 1, name: 'Объект А', address: 'Адрес 1' }] });
    mockMutateAsync.mockResolvedValue({ id: '1' });
  });

  it('renders step 1 with object selection', async () => {
    renderWithProviders(<DefectForm />, { initialEntries: ['/defects/new'] });
    expect(await screen.findByText('Выберите объект')).toBeInTheDocument();
    expect(screen.getByText('Объект')).toBeInTheDocument();
  });

  it('shows validation message when next disabled', async () => {
    renderWithProviders(<DefectForm />, { initialEntries: ['/defects/new'] });
    await screen.findByText(/выберите объект/i);
    expect(screen.getAllByText(/выберите объект/i).length).toBeGreaterThan(0);
    const nextBtn = screen.getByRole('button', { name: /далее/i });
    expect(nextBtn).toBeDisabled();
  });

  it('navigates to step 2 when object selected and next clicked', async () => {
    renderWithProviders(<DefectForm />, { initialEntries: ['/defects/new'] });
    await screen.findByText('Объект А');
    fireEvent.click(screen.getByText('Объект А'));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    expect(screen.getByText('Категория дефекта')).toBeInTheDocument();
  });

  it('shows step 2 validation when category and criticality not selected', async () => {
    renderWithProviders(<DefectForm />, { initialEntries: ['/defects/new'] });
    await screen.findByText('Объект А');
    fireEvent.click(screen.getByText('Объект А'));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    expect(screen.getByText('Категория дефекта')).toBeInTheDocument();
    const nextBtn = screen.getByRole('button', { name: /далее/i });
    expect(nextBtn).toBeDisabled();
    expect(screen.getByText('Выберите категорию и критичность')).toBeInTheDocument();
  });

  it('navigates to step 3 when category and criticality selected', async () => {
    renderWithProviders(<DefectForm />, { initialEntries: ['/defects/new'] });
    await screen.findByText('Объект А');
    fireEvent.click(screen.getByText('Объект А'));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    fireEvent.click(screen.getByText('Кат'));
    fireEvent.click(screen.getByText('Высокая'));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    expect(screen.getByText('Описание дефекта')).toBeInTheDocument();
  });

  it('shows step 3 validation when title and description empty', async () => {
    renderWithProviders(<DefectForm />, { initialEntries: ['/defects/new'] });
    await screen.findByText('Объект А');
    fireEvent.click(screen.getByText('Объект А'));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    fireEvent.click(screen.getByText('Кат'));
    fireEvent.click(screen.getByText('Высокая'));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    const nextBtn = screen.getByRole('button', { name: /далее/i });
    expect(nextBtn).toBeDisabled();
    expect(screen.getByText('Заполните заголовок и описание')).toBeInTheDocument();
  });

  it('pre-selects object when object param in URL', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === '/objects') return Promise.resolve({ results: [{ id: 1, name: 'Объект А', address: 'Адрес 1' }] });
      if (url === '/objects/1') return Promise.resolve({ id: 1, name: 'Объект А', address: 'Адрес 1' });
      return Promise.resolve({});
    });
    renderWithProviders(<DefectForm />, { initialEntries: ['/defects/new?object=1'] });
    await screen.findByText('Выберите объект');
    await screen.findByText('Объект А');
    const nextBtn = screen.getByRole('button', { name: /далее/i });
    expect(nextBtn).not.toBeDisabled();
  });

  it('submits defect via API when form completed', async () => {
    renderWithProviders(<DefectForm />, { initialEntries: ['/defects/new'] });
    await screen.findByText('Объект А');
    fireEvent.click(screen.getByText('Объект А'));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    fireEvent.click(screen.getByText('Кат'));
    fireEvent.click(screen.getByText('Высокая'));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    const titleInput = screen.getByPlaceholderText(/краткое описание дефекта/i);
    const descInput = screen.getByPlaceholderText(/опишите дефект подробно/i);
    fireEvent.change(titleInput, { target: { value: 'Тестовый дефект' } });
    fireEvent.change(descInput, { target: { value: 'Подробное описание' } });
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    fireEvent.click(screen.getByRole('button', { name: /далее/i }));
    const submitBtn = screen.getByRole('button', { name: /создать дефект/i });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          object_id: 1,
          category_id: 1,
          criticality_id: 1,
          title: 'Тестовый дефект',
          description: 'Подробное описание',
        })
      );
    });
  });
});
