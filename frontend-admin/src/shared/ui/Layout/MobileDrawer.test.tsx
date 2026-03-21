import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MobileDrawer } from './MobileDrawer';

describe('MobileDrawer', () => {
  it('renders when open', () => {
    render(
      <MemoryRouter>
        <MobileDrawer isOpen onClose={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByText('Avtoban Admin')).toBeInTheDocument();
    expect(screen.getByText('Главная')).toBeInTheDocument();
  });

  it('calls onClose when overlay clicked', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <MobileDrawer isOpen onClose={onClose} />
      </MemoryRouter>
    );
    const overlay = document.querySelector('[aria-hidden="true"]');
    if (overlay) fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalled();
  });

  it('has close button', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <MobileDrawer isOpen onClose={onClose} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByLabelText(/закрыть меню/i));
    expect(onClose).toHaveBeenCalled();
  });
});
