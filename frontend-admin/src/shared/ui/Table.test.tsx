import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableFooter,
} from './Table';

describe('Table', () => {
  it('renders table structure', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Колонка 1</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ячейка 1</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    expect(screen.getByText('Колонка 1')).toBeInTheDocument();
    expect(screen.getByText('Ячейка 1')).toBeInTheDocument();
  });

  it('renders TableFooter', () => {
    render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Данные</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Итого</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    );
    expect(screen.getByText('Итого')).toBeInTheDocument();
  });
});
