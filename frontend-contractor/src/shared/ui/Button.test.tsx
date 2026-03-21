import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Нажми</Button>);
    expect(screen.getByText('Нажми')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Кнопка</Button>);
    fireEvent.click(screen.getByText('Кнопка'));
    expect(onClick).toHaveBeenCalled();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Кнопка</Button>);
    expect(screen.getByText('Кнопка')).toBeDisabled();
  });

  it('shows loading state', () => {
    render(<Button isLoading>Кнопка</Button>);
    expect(screen.getByText('Кнопка')).toBeDisabled();
  });

  it('renders with leftIcon', () => {
    render(<Button leftIcon={<span data-testid="icon">I</span>}>Кнопка</Button>);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });
});
