import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Sidebar } from './Sidebar';

describe('Sidebar', () => {
  it('renders nav items', () => {
    renderWithProviders(<Sidebar isCollapsed={false} onToggleCollapse={vi.fn()} />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(screen.getByText('Объекты')).toBeInTheDocument();
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Осмотры')).toBeInTheDocument();
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
    expect(screen.getByText('Аналитика')).toBeInTheDocument();
    expect(screen.getByText('Настройки')).toBeInTheDocument();
  });

  it('calls onToggleCollapse when collapse button clicked', () => {
    const onToggleCollapse = vi.fn();
    renderWithProviders(
      <Sidebar isCollapsed={false} onToggleCollapse={onToggleCollapse} />,
      { initialEntries: ['/dashboard'] }
    );
    fireEvent.click(screen.getByTitle('Свернуть'));
    expect(onToggleCollapse).toHaveBeenCalled();
  });

  it('hides labels when collapsed', () => {
    renderWithProviders(<Sidebar isCollapsed onToggleCollapse={vi.fn()} />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getByTitle('Развернуть')).toBeInTheDocument();
  });
});
