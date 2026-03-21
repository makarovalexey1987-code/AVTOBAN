import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DropdownMenu } from './DropdownMenu';

const mockItems = [
  { id: 'edit', label: 'Edit', onClick: vi.fn() },
  { id: 'delete', label: 'Delete', onClick: vi.fn(), variant: 'danger' as const },
];

describe('DropdownMenu', () => {
  it('renders trigger', () => {
    render(
      <DropdownMenu
        trigger={<button type="button">Open menu</button>}
        items={mockItems}
      />
    );
    expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument();
  });

  it('shows menu when trigger is clicked', () => {
    render(
      <DropdownMenu
        trigger={<button type="button">Open</button>}
        items={mockItems}
      />
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /open/i }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /delete/i })).toBeInTheDocument();
  });

  it('calls item onClick when menu item is clicked', () => {
    const editClick = vi.fn();
    render(
      <DropdownMenu
        trigger={<button type="button">Open</button>}
        items={[{ id: 'edit', label: 'Edit', onClick: editClick }]}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /open/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /edit/i }));
    expect(editClick).toHaveBeenCalledTimes(1);
  });

  it('renders divider', () => {
    const items = [
      { id: 'a', label: 'A' },
      { type: 'divider' as const },
      { id: 'b', label: 'B' },
    ];
    render(
      <DropdownMenu
        trigger={<button type="button">Open</button>}
        items={items}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /open/i }));
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });
});
