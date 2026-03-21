import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Sidebar } from './Sidebar';

describe('Sidebar', () => {
  it('renders contractor nav items', () => {
    renderWithProviders(<Sidebar isCollapsed={false} onToggleCollapse={vi.fn()} />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Осмотры')).toBeInTheDocument();
    expect(screen.getByText('Споры')).toBeInTheDocument();
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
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

  it('shows expand button when collapsed', () => {
    renderWithProviders(<Sidebar isCollapsed onToggleCollapse={vi.fn()} />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getByTitle('Развернуть')).toBeInTheDocument();
  });

  it('hides labels when collapsed', () => {
    renderWithProviders(<Sidebar isCollapsed onToggleCollapse={vi.fn()} />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.queryByText('Свернуть')).not.toBeInTheDocument();
  });

  it('highlights active nav item', () => {
    renderWithProviders(<Sidebar isCollapsed={false} onToggleCollapse={vi.fn()} />, {
      initialEntries: ['/defects'],
    });
    const defectsLink = screen.getByText('Дефекты').closest('a');
    expect(defectsLink).toHaveClass('shadow-glow');
  });
});
