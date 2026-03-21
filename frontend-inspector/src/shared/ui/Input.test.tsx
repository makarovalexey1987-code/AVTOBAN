import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from './Input';

describe('Input', () => {
  it('renders input element', () => {
    render(<Input placeholder="Enter text" />);
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(<Input label="Email" name="email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('displays error message', () => {
    render(<Input error="Invalid value" name="field" />);
    expect(screen.getByText('Invalid value')).toBeInTheDocument();
  });

  it('displays hint when provided and no error', () => {
    render(<Input hint="Optional hint" name="field" />);
    expect(screen.getByText('Optional hint')).toBeInTheDocument();
  });

  it('calls onChange when value changes', () => {
    const handleChange = vi.fn();
    render(<Input onChange={handleChange} name="field" />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'test' } });
    expect(handleChange).toHaveBeenCalled();
  });

  it('can be disabled', () => {
    render(<Input disabled name="field" />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('displays value when controlled', () => {
    render(<Input value="controlled value" readOnly name="field" />);
    expect(screen.getByDisplayValue('controlled value')).toBeInTheDocument();
  });
});
