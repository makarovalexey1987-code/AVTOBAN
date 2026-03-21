import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MyTasksWidget } from './MyTasksWidget';
import { mockContractorStats } from '@/test/mocks/data';

describe('MyTasksWidget', () => {
  it('renders title', () => {
    render(<MyTasksWidget />);
    expect(screen.getByText('Статистика по дефектам')).toBeInTheDocument();
  });

  it('renders stat items when stats provided', () => {
    render(<MyTasksWidget stats={mockContractorStats} />);
    expect(screen.getByText('Всего дефектов')).toBeInTheDocument();
    expect(screen.getByText('Устранено')).toBeInTheDocument();
    expect(screen.getByText('Ожидают действия')).toBeInTheDocument();
    expect(screen.getByText('В работе')).toBeInTheDocument();
    expect(screen.getByText('На проверке')).toBeInTheDocument();
    expect(screen.getByText('В споре')).toBeInTheDocument();
    expect(screen.getByText('Просрочено')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('shows zeros when no stats', () => {
    render(<MyTasksWidget />);
    expect(screen.getAllByText('0').length).toBeGreaterThan(0);
  });

  it('shows loading state', () => {
    render(<MyTasksWidget isLoading />);
    expect(screen.getByText('Статистика по дефектам')).toBeInTheDocument();
  });
});
