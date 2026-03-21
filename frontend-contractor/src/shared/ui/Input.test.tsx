import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from './Input';

describe('Input', () => {
  it('renders with label', () => {
    render(<Input name="field" label="Поле" placeholder="Введите" />);
    expect(screen.getByLabelText('Поле')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Введите')).toBeInTheDocument();
  });

  it('calls onChange when value changes', () => {
    const onChange = vi.fn();
    render(<Input onChange={onChange} placeholder="test" />);
    fireEvent.change(screen.getByPlaceholderText('test'), { target: { value: 'test' } });
    expect(onChange).toHaveBeenCalled();
  });

  it('shows error message', () => {
    render(<Input error="Ошибка валидации" />);
    expect(screen.getByText('Ошибка валидации')).toBeInTheDocument();
  });
});
