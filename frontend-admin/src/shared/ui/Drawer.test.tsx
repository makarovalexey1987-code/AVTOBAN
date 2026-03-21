import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Drawer } from './Drawer';

describe('Drawer', () => {
  it('renders overlay when closed but content is off-screen', () => {
    render(
      <Drawer isOpen={false} onClose={vi.fn()}>
        <p>Содержимое</p>
      </Drawer>
    );
    const overlay = document.querySelector('[aria-hidden="true"]');
    expect(overlay).toBeInTheDocument();
  });

  it('renders content when open', () => {
    render(
      <Drawer isOpen onClose={vi.fn()}>
        <p>Содержимое</p>
      </Drawer>
    );
    expect(screen.getByText('Содержимое')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(
      <Drawer isOpen title="Заголовок" onClose={vi.fn()}>
        <p>Содержимое</p>
      </Drawer>
    );
    expect(screen.getByText('Заголовок')).toBeInTheDocument();
  });

  it('calls onClose when overlay clicked', () => {
    const onClose = vi.fn();
    render(
      <Drawer isOpen onClose={onClose}>
        <p>Содержимое</p>
      </Drawer>
    );
    const overlay = document.querySelector('[aria-hidden="true"]');
    if (overlay) fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when Escape pressed', () => {
    const onClose = vi.fn();
    render(
      <Drawer isOpen onClose={onClose}>
        <p>Содержимое</p>
      </Drawer>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('has role dialog', () => {
    render(
      <Drawer isOpen onClose={vi.fn()}>
        <p>Содержимое</p>
      </Drawer>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
