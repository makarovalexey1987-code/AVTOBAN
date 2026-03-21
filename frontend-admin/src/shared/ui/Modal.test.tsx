import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from './Modal';

describe('Modal', () => {
  it('returns null when closed', () => {
    const { container } = render(
      <Modal isOpen={false} onClose={vi.fn()}>
        <p>Содержимое</p>
      </Modal>
    );
    expect(screen.queryByText('Содержимое')).not.toBeInTheDocument();
  });

  it('renders content when open', () => {
    render(
      <Modal isOpen onClose={vi.fn()}>
        <p>Содержимое</p>
      </Modal>
    );
    expect(screen.getByText('Содержимое')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(
      <Modal isOpen title="Заголовок" onClose={vi.fn()}>
        <p>Содержимое</p>
      </Modal>
    );
    expect(screen.getByText('Заголовок')).toBeInTheDocument();
  });

  it('calls onClose when overlay clicked by default', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        <p>Содержимое</p>
      </Modal>
    );
    const overlay = document.querySelector('[aria-hidden="true"]');
    if (overlay) fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalled();
  });

  it('does not call onClose when overlay clicked if closeOnOverlayClick is false', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} closeOnOverlayClick={false}>
        <p>Содержимое</p>
      </Modal>
    );
    const overlay = document.querySelector('[aria-hidden="true"]');
    if (overlay) fireEvent.click(overlay);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('calls onClose when Escape pressed', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        <p>Содержимое</p>
      </Modal>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('has role dialog', () => {
    render(
      <Modal isOpen onClose={vi.fn()}>
        <p>Содержимое</p>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
