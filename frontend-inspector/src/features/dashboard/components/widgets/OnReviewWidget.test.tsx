import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { OnReviewWidget } from './OnReviewWidget';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockData = [
  {
    id: '1',
    code: 'DEF-002',
    title: 'Дефект на проверке',
    object_name: 'Объект Б',
    criticality: 'Средняя',
    criticality_color: '#F59E0B',
  },
];

describe('OnReviewWidget', () => {
  it('renders title', () => {
    renderWithProviders(<OnReviewWidget />);
    expect(screen.getByText('На проверке')).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    renderWithProviders(<OnReviewWidget isLoading />);
    expect(screen.getByText('На проверке')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    renderWithProviders(<OnReviewWidget data={[]} />);
    expect(screen.getAllByText('Нет дефектов на проверке').length).toBeGreaterThanOrEqual(1);
  });

  it('renders defect list when data provided', () => {
    renderWithProviders(<OnReviewWidget data={mockData} />);
    expect(screen.getByText('DEF-002')).toBeInTheDocument();
    expect(screen.getByText('Дефект на проверке')).toBeInTheDocument();
  });

  it('navigates to defect when item clicked', () => {
    renderWithProviders(<OnReviewWidget data={mockData} />);
    fireEvent.click(screen.getByText('DEF-002'));
    expect(mockNavigate).toHaveBeenCalledWith('/defects/1');
  });
});
