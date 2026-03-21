import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('renders with label', () => {
    render(<Textarea name="desc" label="Описание" placeholder="Введите" />);
    expect(screen.getByLabelText('Описание')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Введите')).toBeInTheDocument();
  });

  it('shows error message', () => {
    render(<Textarea error="Ошибка" />);
    expect(screen.getByText('Ошибка')).toBeInTheDocument();
  });

  it('shows hint when no error', () => {
    render(<Textarea hint="Подсказка" />);
    expect(screen.getByText('Подсказка')).toBeInTheDocument();
  });
});
