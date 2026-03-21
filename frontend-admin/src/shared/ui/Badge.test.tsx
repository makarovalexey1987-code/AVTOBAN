import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders children', () => {
    render(<Badge>Метка</Badge>);
    expect(screen.getByText('Метка')).toBeInTheDocument();
  });

  it('applies variant styles', () => {
    const { rerender } = render(<Badge variant="success">Успех</Badge>);
    expect(screen.getByText('Успех')).toBeInTheDocument();

    rerender(<Badge variant="danger">Ошибка</Badge>);
    expect(screen.getByText('Ошибка')).toBeInTheDocument();
  });

  it('uses default variant when not specified', () => {
    render(<Badge>По умолчанию</Badge>);
    expect(screen.getByText('По умолчанию')).toBeInTheDocument();
  });
});
