import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Sidebar } from './Sidebar';

describe('Sidebar', () => {
  it('renders nav items', () => {
    render(
      <MemoryRouter>
        <Sidebar isCollapsed={false} onToggleCollapse={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(screen.getByText('Пользователи')).toBeInTheDocument();
    expect(screen.getByText('Журнал аудита')).toBeInTheDocument();
  });

  it('calls onToggleCollapse when collapse button clicked', () => {
    const onToggleCollapse = vi.fn();
    render(
      <MemoryRouter>
        <Sidebar isCollapsed={false} onToggleCollapse={onToggleCollapse} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByTitle(/свернуть/i));
    expect(onToggleCollapse).toHaveBeenCalled();
  });

  it('shows collapse label when expanded', () => {
    render(
      <MemoryRouter>
        <Sidebar isCollapsed={false} onToggleCollapse={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByText('Свернуть')).toBeInTheDocument();
  });
});
