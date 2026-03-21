import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Toast, ToastContainer } from './Toast';

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('renders title and message', () => {
    renderWithProviders(
      <Toast
        id="1"
        type="success"
        title="Успех"
        message="Операция выполнена"
        onClose={vi.fn()}
        duration={0}
      />
    );
    expect(screen.getByText('Успех')).toBeInTheDocument();
    expect(screen.getByText('Операция выполнена')).toBeInTheDocument();
  });

  it('renders without message', () => {
    renderWithProviders(
      <Toast id="1" type="info" title="Инфо" onClose={vi.fn()} duration={0} />
    );
    expect(screen.getByText('Инфо')).toBeInTheDocument();
  });

  it('calls onClose when close button clicked', () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Toast id="1" type="success" title="Test" onClose={onClose} duration={0} />
    );
    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    vi.advanceTimersByTime(350);
    expect(onClose).toHaveBeenCalledWith('1');
  });

  it('has role alert', () => {
    renderWithProviders(
      <Toast id="1" type="error" title="Ошибка" onClose={vi.fn()} duration={0} />
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});

describe('ToastContainer', () => {
  it('renders multiple toasts', () => {
    renderWithProviders(
      <ToastContainer
        toasts={[
          { id: '1', type: 'success', title: 'Toast 1' },
          { id: '2', type: 'error', title: 'Toast 2' },
        ]}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('Toast 1')).toBeInTheDocument();
    expect(screen.getByText('Toast 2')).toBeInTheDocument();
  });
});
