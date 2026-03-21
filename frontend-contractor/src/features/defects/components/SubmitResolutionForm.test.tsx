import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SubmitResolutionForm } from './SubmitResolutionForm';

describe('SubmitResolutionForm', () => {
  it('renders when open', () => {
    render(
      <SubmitResolutionForm isOpen onClose={vi.fn()} onSubmit={vi.fn()} />
    );
    expect(screen.getByText('Отправка решения')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/опишите, что было сделано/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/фактическая дата выполнения/i)).toBeInTheDocument();
  });

  it('calls onClose when cancel clicked', () => {
    const onClose = vi.fn();
    render(
      <SubmitResolutionForm isOpen onClose={onClose} onSubmit={vi.fn()} />
    );
    fireEvent.click(screen.getByText('Отмена'));
    expect(onClose).toHaveBeenCalled();
  });

  it('submit button is disabled without files', () => {
    render(
      <SubmitResolutionForm isOpen onClose={vi.fn()} onSubmit={vi.fn()} />
    );
    expect(screen.getByText('Отправить на проверку')).toBeDisabled();
  });
});
