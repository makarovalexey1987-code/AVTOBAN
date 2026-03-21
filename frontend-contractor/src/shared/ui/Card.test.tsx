import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './Card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Контент</Card>);
    expect(screen.getByText('Контент')).toBeInTheDocument();
  });

  it('renders CardHeader, CardTitle, CardContent, CardFooter', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Заголовок</CardTitle>
        </CardHeader>
        <CardContent>Тело карточки</CardContent>
        <CardFooter>Подвал</CardFooter>
      </Card>
    );
    expect(screen.getByText('Заголовок')).toBeInTheDocument();
    expect(screen.getByText('Тело карточки')).toBeInTheDocument();
    expect(screen.getByText('Подвал')).toBeInTheDocument();
  });
});
