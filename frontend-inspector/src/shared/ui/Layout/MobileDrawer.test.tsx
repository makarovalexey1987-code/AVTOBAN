import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { MobileDrawer } from './MobileDrawer';

describe('MobileDrawer', () => {
  it('renders nav items when open', () => {
    renderWithProviders(
      <MobileDrawer isOpen onClose={vi.fn()} />,
      { initialEntries: ['/dashboard'] }
    );
    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(screen.getByText('Объекты')).toBeInTheDocument();
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Осмотры')).toBeInTheDocument();
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
    expect(screen.getByText('Аналитика')).toBeInTheDocument();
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
});
