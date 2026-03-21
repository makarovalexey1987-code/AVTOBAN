import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { MobileDrawer } from './MobileDrawer';

describe('MobileDrawer', () => {
  it('renders contractor nav items when open', () => {
    renderWithProviders(<MobileDrawer isOpen onClose={vi.fn()} />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Осмотры')).toBeInTheDocument();
    expect(screen.getByText('Споры')).toBeInTheDocument();
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
    expect(screen.getByText('Настройки')).toBeInTheDocument();
  });

  it('calls onClose when close button clicked', () => {
    const onClose = vi.fn();
    renderWithProviders(<MobileDrawer isOpen onClose={onClose} />);
    fireEvent.click(screen.getByLabelText('Закрыть меню'));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when overlay clicked', () => {
    const onClose = vi.fn();
    renderWithProviders(<MobileDrawer isOpen onClose={onClose} />);
    const overlay = document.querySelector('[aria-hidden="true"]');
    if (overlay) fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalled();
  });

  it('renders logo in drawer', () => {
    renderWithProviders(<MobileDrawer isOpen onClose={vi.fn()} />);
    expect(screen.getByAltText('АВТОБАН')).toBeInTheDocument();
  });

  it('applies hidden transform when closed', () => {
    const { container } = renderWithProviders(<MobileDrawer isOpen={false} onClose={vi.fn()} />);
    const aside = container.querySelector('aside');
    expect(aside).toHaveClass('-translate-x-full');
  });
});
