import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { QuickActionsWidget } from './QuickActionsWidget';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('QuickActionsWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders title and action buttons', () => {
    renderWithProviders(<QuickActionsWidget />);
    expect(screen.getByText('Быстрые действия')).toBeInTheDocument();
    expect(screen.getByText('Создать дефект')).toBeInTheDocument();
    expect(screen.getByText('Создать осмотр')).toBeInTheDocument();
    expect(screen.getByText('Сформировать отчет')).toBeInTheDocument();
  });

  it('navigates to defects/new when create defect clicked', () => {
    renderWithProviders(<QuickActionsWidget />);
    fireEvent.click(screen.getByText('Создать дефект'));
    expect(mockNavigate).toHaveBeenCalledWith('/defects/new');
  });

  it('navigates to inspections/new when create inspection clicked', () => {
    renderWithProviders(<QuickActionsWidget />);
    fireEvent.click(screen.getByText('Создать осмотр'));
    expect(mockNavigate).toHaveBeenCalledWith('/inspections/new');
  });
});
