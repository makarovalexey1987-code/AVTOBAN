import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ObjectCreatePage } from './ObjectCreatePage';

vi.mock('../hooks', () => ({
  useCreateObject: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock('../components', () => ({
  ObjectForm: () => <div data-testid="object-form">Create form</div>,
}));

describe('ObjectCreatePage', () => {
  it('renders create form', () => {
    renderWithProviders(<ObjectCreatePage />, { initialEntries: ['/objects/new'] });
    expect(screen.getByText('Создание объекта')).toBeInTheDocument();
    expect(screen.getByTestId('object-form')).toBeInTheDocument();
  });
});
