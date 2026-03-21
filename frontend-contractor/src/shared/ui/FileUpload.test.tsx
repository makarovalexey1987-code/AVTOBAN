import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FileUpload } from './FileUpload';

describe('FileUpload', () => {
  it('renders drop zone text', () => {
    render(<FileUpload onFilesSelected={vi.fn()} />);
    expect(screen.getByText('Перетащите файлы сюда')).toBeInTheDocument();
  });

  it('renders max size info', () => {
    render(<FileUpload onFilesSelected={vi.fn()} maxSize={1024} />);
    expect(screen.getByText(/КБ/)).toBeInTheDocument();
  });

  it('calls onFilesSelected when file selected', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} />);
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeInTheDocument();
    const file = new File(['content'], 'test.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: 100 });
    fireEvent.change(input!, { target: { files: [file] } });
    expect(onFilesSelected).toHaveBeenCalledWith([file]);
  });

  it('shows error when file exceeds max size', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} maxSize={10} />);
    const input = document.querySelector('input[type="file"]');
    const file = new File(['x'.repeat(1000)], 'large.png', { type: 'image/png' });
    fireEvent.change(input!, { target: { files: [file] } });
    expect(screen.getByText(/превышает максимальный размер/)).toBeInTheDocument();
  });

  it('removes file when remove button clicked', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} />);
    const input = document.querySelector('input[type="file"]');
    const file = new File(['x'], 'test.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: 1 });
    fireEvent.change(input!, { target: { files: [file] } });
    expect(screen.getByText('test.png')).toBeInTheDocument();
    const removeButtons = screen.getAllByRole('button');
    fireEvent.click(removeButtons[removeButtons.length - 1]);
    expect(onFilesSelected).toHaveBeenLastCalledWith([]);
  });
});
