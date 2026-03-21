import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DropdownMenu } from './DropdownMenu';

const items = [
  { id: 'edit', label: 'Редактировать', onClick: vi.fn() },
  { id: 'delete', label: 'Удалить', onClick: vi.fn(), variant: 'danger' as const },
];

describe('DropdownMenu', () => {
  it('renders trigger', () => {
    render(
      <DropdownMenu trigger={<button>Меню</button>} items={items} />
    );
    expect(screen.getByText('Меню')).toBeInTheDocument();
  });

  it('opens menu on trigger click', () => {
    render(
      <DropdownMenu trigger={<button>Меню</button>} items={items} />
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Меню'));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /редактировать/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /удалить/i })).toBeInTheDocument();
  });

  it('calls onClick when item clicked', () => {
    const onEdit = vi.fn();
    const itemsWithHandler = [{ id: 'edit', label: 'Редактировать', onClick: onEdit }];
    render(
      <DropdownMenu trigger={<button>Меню</button>} items={itemsWithHandler} />
    );
    fireEvent.click(screen.getByText('Меню'));
    fireEvent.click(screen.getByRole('menuitem', { name: /редактировать/i }));
    expect(onEdit).toHaveBeenCalled();
  });

  it('closes on Escape', () => {
    render(
      <DropdownMenu trigger={<button>Меню</button>} items={items} />
    );
    fireEvent.click(screen.getByText('Меню'));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('renders divider', () => {
    const itemsWithDivider = [
      { id: 'a', label: 'A', onClick: vi.fn() },
      { type: 'divider' as const },
      { id: 'b', label: 'B', onClick: vi.fn() },
    ];
    render(
      <DropdownMenu trigger={<button>Меню</button>} items={itemsWithDivider} />
    );
    fireEvent.click(screen.getByText('Меню'));
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('does not call onClick for disabled item', () => {
    const onClick = vi.fn();
    const itemsWithDisabled = [{ id: 'x', label: 'X', onClick, disabled: true }];
    render(
      <DropdownMenu trigger={<button>Меню</button>} items={itemsWithDisabled} />
    );
    fireEvent.click(screen.getByText('Меню'));
    fireEvent.click(screen.getByRole('menuitem', { name: /x/i }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
