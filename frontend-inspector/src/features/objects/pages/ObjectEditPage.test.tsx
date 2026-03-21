import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ObjectEditPage } from './ObjectEditPage';
import { mockObject } from '@/test/mocks/data';

const mockUseObject = vi.fn();
const mockMutate = vi.fn();

vi.mock('../hooks', () => ({
  useObject: (...args: unknown[]) => mockUseObject(...args),
  useUpdateObject: () => ({ mutate: mockMutate, isPending: false }),
}));

vi.mock('../components', () => ({
  ObjectForm: ({ object }: { object: typeof mockObject }) => (
    <div data-testid="object-form">Edit {object.name}</div>
  ),
}));

describe('ObjectEditPage', () => {
  beforeEach(() => {
    mockUseObject.mockReturnValue({
      data: mockObject,
      isLoading: false,
      error: null,
    });
  });

  it('renders edit form', () => {
    renderWithProviders(<ObjectEditPage />, { initialEntries: ['/objects/1/edit'] });
    expect(screen.getByText('Редактирование объекта')).toBeInTheDocument();
    expect(screen.getByTestId('object-form')).toBeInTheDocument();
    expect(screen.getByText('Объект А')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    mockUseObject.mockReturnValue({ data: null, isLoading: true, error: null });
    renderWithProviders(<ObjectEditPage />, { initialEntries: ['/objects/1/edit'] });
    expect(screen.queryByText('Редактирование объекта')).not.toBeInTheDocument();
  });

  it('shows error state when object not found', () => {
    mockUseObject.mockReturnValue({ data: null, isLoading: false, error: new Error('Not found') });
    renderWithProviders(<ObjectEditPage />, { initialEntries: ['/objects/999/edit'] });
    expect(screen.getByText('Объект не найден')).toBeInTheDocument();
  });
});
