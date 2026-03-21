import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InitiateDisputeModal } from './InitiateDisputeModal';

describe('InitiateDisputeModal', () => {
  it('renders when open', () => {
    render(
      <InitiateDisputeModal
        isOpen
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />
    );
    expect(screen.getByText('Инициировать спор')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/подробно опишите/i)).toBeInTheDocument();
  });

  it('renders defect title when provided', () => {
    render(
      <InitiateDisputeModal
        isOpen
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        defectTitle="Трещина в стене"
      />
    );
    expect(screen.getByText('Трещина в стене')).toBeInTheDocument();
  });

  it('calls onClose when cancel clicked', () => {
    const onClose = vi.fn();
    render(
      <InitiateDisputeModal isOpen onClose={onClose} onSubmit={vi.fn()} />
    );
    fireEvent.click(screen.getByText('Отмена'));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when cancel clicked', () => {
    const onClose = vi.fn();
    render(
      <InitiateDisputeModal isOpen onClose={onClose} onSubmit={vi.fn()} />
    );
    fireEvent.click(screen.getByText('Отмена'));
    expect(onClose).toHaveBeenCalled();
  });
});
