import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Нажми</Button>);
    expect(screen.getByRole('button', { name: /нажми/i })).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Нажми</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalled();
  });

  it('shows loading state', () => {
    render(<Button isLoading>Загрузка</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Отключено</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('supports different variants', () => {
    render(<Button variant="danger">Удалить</Button>);
    expect(screen.getByText('Удалить')).toBeInTheDocument();
  });

  it('supports different sizes', () => {
    render(<Button size="sm">Маленький</Button>);
    expect(screen.getByText('Маленький')).toBeInTheDocument();
  });
});
