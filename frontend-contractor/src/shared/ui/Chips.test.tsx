import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Chips } from './Chips';

const options = [
  { id: 'a', label: 'Вариант A' },
  { id: 'b', label: 'Вариант B' },
  { id: 'c', label: 'Вариант C' },
];

describe('Chips', () => {
  it('renders options', () => {
    render(<Chips options={options} selected="" onChange={vi.fn()} />);
    expect(screen.getByText('Вариант A')).toBeInTheDocument();
    expect(screen.getByText('Вариант B')).toBeInTheDocument();
    expect(screen.getByText('Вариант C')).toBeInTheDocument();
  });

  it('calls onChange when chip clicked', () => {
    const onChange = vi.fn();
    render(<Chips options={options} selected="" onChange={onChange} />);
    fireEvent.click(screen.getByText('Вариант A'));
    expect(onChange).toHaveBeenCalledWith('a');
  });

  it('deselects when clicking selected chip', () => {
    const onChange = vi.fn();
    render(<Chips options={options} selected="a" onChange={onChange} />);
    fireEvent.click(screen.getByText('Вариант A'));
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('supports multiple selection', () => {
    const onChange = vi.fn();
    render(
      <Chips options={options} selected={['a']} onChange={onChange} multiple />
    );
    fireEvent.click(screen.getByText('Вариант B'));
    expect(onChange).toHaveBeenCalledWith(['a', 'b']);
  });
});
