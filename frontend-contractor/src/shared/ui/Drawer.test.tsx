import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Drawer } from './Drawer';

describe('Drawer', () => {
  it('renders dialog in DOM when closed but visually hidden', () => {
    render(
      <Drawer isOpen={false} onClose={vi.fn()}>
        Контент
      </Drawer>
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveClass('translate-y-full');
  });

  it('renders content when open', () => {
    render(
      <Drawer isOpen onClose={vi.fn()}>
        Контент drawer
      </Drawer>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Контент drawer')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(
      <Drawer isOpen onClose={vi.fn()} title="Заголовок">
        Контент
      </Drawer>
    );
    expect(screen.getByText('Заголовок')).toBeInTheDocument();
  });

  it('calls onClose when close button clicked', () => {
    const onClose = vi.fn();
    render(
      <Drawer isOpen onClose={onClose}>
        Контент
      </Drawer>
    );
    fireEvent.click(screen.getByLabelText('Закрыть'));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when overlay clicked', () => {
    const onClose = vi.fn();
    render(
      <Drawer isOpen onClose={onClose}>
        Контент
      </Drawer>
    );
    const overlay = document.querySelector('[aria-hidden="true"]');
    if (overlay) fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose on Escape key', () => {
    const onClose = vi.fn();
    render(
      <Drawer isOpen onClose={onClose}>
        Контент
      </Drawer>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
