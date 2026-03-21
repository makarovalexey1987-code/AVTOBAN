import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ViewToggle } from './ViewToggle';

describe('ViewToggle', () => {
  it('renders both toggle buttons', () => {
    renderWithProviders(
      <ViewToggle value="compact" onChange={vi.fn()} />
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
  });

  it('calls onChange with compact when first button clicked', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <ViewToggle value="detailed" onChange={onChange} />
    );
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);
    expect(onChange).toHaveBeenCalledWith('compact');
  });

  it('calls onChange with detailed when second button clicked', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <ViewToggle value="compact" onChange={onChange} />
    );
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[1]);
    expect(onChange).toHaveBeenCalledWith('detailed');
  });

  it('has correct titles for accessibility', () => {
    renderWithProviders(
      <ViewToggle value="compact" onChange={vi.fn()} />
    );
    expect(screen.getByTitle('Компактный вид')).toBeInTheDocument();
    expect(screen.getByTitle('Детальный вид')).toBeInTheDocument();
  });
});
