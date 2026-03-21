import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RoadAddressInput } from './RoadAddressInput';

describe('RoadAddressInput', () => {
  it('renders with label and free text mode by default', () => {
    const onChange = vi.fn();
    render(<RoadAddressInput value="" onChange={onChange} />);
    expect(screen.getByText('Дорожная адресация')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/М-4, км 123\+450/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /по полям/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /текст/i })).toBeInTheDocument();
  });

  it('calls onChange when typing in free text mode', () => {
    const onChange = vi.fn();
    render(<RoadAddressInput value="" onChange={onChange} />);
    const input = screen.getByPlaceholderText(/М-4, км 123\+450/);
    fireEvent.change(input, { target: { value: 'М-4, км 100' } });
    expect(onChange).toHaveBeenCalledWith('М-4, км 100');
  });

  it('switches to structured mode when "По полям" clicked', () => {
    const onChange = vi.fn();
    render(<RoadAddressInput value="" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: /по полям/i }));
    expect(screen.getByPlaceholderText('М-4, А-101')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('123')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('450')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Москва')).toBeInTheDocument();
  });

  it('formats and emits value when filling structured fields', () => {
    const onChange = vi.fn();
    render(<RoadAddressInput value="" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: /по полям/i }));

    const roadInput = screen.getByPlaceholderText('М-4, А-101');
    const kmInput = screen.getByPlaceholderText('123');
    fireEvent.change(roadInput, { target: { value: 'М-4' } });
    fireEvent.change(kmInput, { target: { value: '123' } });

    expect(onChange).toHaveBeenLastCalledWith('М-4, км 123');
  });

  it('shows validation error for invalid km', () => {
    const onChange = vi.fn();
    render(<RoadAddressInput value="" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: /по полям/i }));
    const kmInput = screen.getByPlaceholderText('123');
    fireEvent.change(kmInput, { target: { value: '99999' } });
    expect(screen.getByText(/километр: 0–9999/i)).toBeInTheDocument();
  });

  it('accepts custom label and placeholder', () => {
    render(
      <RoadAddressInput
        value=""
        onChange={() => {}}
        label="Местоположение"
        placeholder="Введите адрес"
      />
    );
    expect(screen.getByText('Местоположение')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Введите адрес')).toBeInTheDocument();
  });
});
