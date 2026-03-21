import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from './Input';

describe('Input', () => {
  it('renders input', () => {
    render(<Input placeholder="Введите текст" />);
    expect(screen.getByPlaceholderText('Введите текст')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(<Input label="Email" name="email" />);
    expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument();
  });

  it('shows error message', () => {
    render(<Input error="Обязательное поле" />);
    expect(screen.getByText('Обязательное поле')).toBeInTheDocument();
  });

  it('shows hint when no error', () => {
    render(<Input hint="Подсказка" />);
    expect(screen.getByText('Подсказка')).toBeInTheDocument();
  });

  it('does not show hint when error is present', () => {
    render(<Input hint="Подсказка" error="Ошибка" />);
    expect(screen.getByText('Ошибка')).toBeInTheDocument();
    expect(screen.queryByText('Подсказка')).not.toBeInTheDocument();
  });

  it('calls onChange', () => {
    const onChange = vi.fn();
    render(<Input onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'test' } });
    expect(onChange).toHaveBeenCalled();
  });
});
