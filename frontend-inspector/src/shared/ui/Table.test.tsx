import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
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
    renderWithProviders(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Колонка 1</TableHead>
            <TableHead>Колонка 2</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ячейка 1</TableCell>
            <TableCell>Ячейка 2</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    expect(screen.getByText('Колонка 1')).toBeInTheDocument();
    expect(screen.getByText('Колонка 2')).toBeInTheDocument();
    expect(screen.getByText('Ячейка 1')).toBeInTheDocument();
    expect(screen.getByText('Ячейка 2')).toBeInTheDocument();
  });

  it('renders table footer', () => {
    renderWithProviders(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Data</TableCell>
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
