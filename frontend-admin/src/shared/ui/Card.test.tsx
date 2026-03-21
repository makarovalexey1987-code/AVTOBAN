import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './Card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Содержимое</Card>);
    expect(screen.getByText('Содержимое')).toBeInTheDocument();
  });

  it('supports variant prop', () => {
    render(<Card variant="accent">Акцент</Card>);
    expect(screen.getByText('Акцент')).toBeInTheDocument();
  });

  it('renders CardHeader, CardTitle, CardContent, CardFooter', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Заголовок</CardTitle>
        </CardHeader>
        <CardContent>Контент</CardContent>
        <CardFooter>Подвал</CardFooter>
      </Card>
    );
    expect(screen.getByText('Заголовок')).toBeInTheDocument();
    expect(screen.getByText('Контент')).toBeInTheDocument();
    expect(screen.getByText('Подвал')).toBeInTheDocument();
  });
});
