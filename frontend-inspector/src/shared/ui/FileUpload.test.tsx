import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { FileUpload } from './FileUpload';

vi.mock('@/shared/lib/formatters', () => ({
  formatFileSize: (bytes: number) => `${bytes / 1024} KB`,
}));

describe('FileUpload', () => {
  it('renders drop zone text', () => {
    renderWithProviders(
      <FileUpload onFilesSelected={vi.fn()} />
    );
    expect(screen.getByText(/drag and drop files here/i)).toBeInTheDocument();
    expect(screen.getByText(/click to select/i)).toBeInTheDocument();
  });

  it('shows max size info', () => {
    renderWithProviders(
      <FileUpload onFilesSelected={vi.fn()} maxSize={1024 * 1024} />
    );
    expect(screen.getByText(/1024 KB/i)).toBeInTheDocument();
  });

  it('calls onFilesSelected when file selected', () => {
    const onFilesSelected = vi.fn();
    renderWithProviders(
      <FileUpload onFilesSelected={onFilesSelected} />
    );
    const input = document.querySelector('input[type="file"]');
    const file = new File(['content'], 'test.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: 1024 });
    fireEvent.change(input!, { target: { files: [file] } });
    expect(onFilesSelected).toHaveBeenCalledWith([file]);
  });

  it('removes file when remove button clicked', () => {
    const onFilesSelected = vi.fn();
    renderWithProviders(
      <FileUpload onFilesSelected={onFilesSelected} />
    );
    const input = document.querySelector('input[type="file"]');
    const file = new File(['content'], 'test.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: 1024 });
    fireEvent.change(input!, { target: { files: [file] } });
    expect(screen.getByText('test.png')).toBeInTheDocument();
    const removeButtons = screen.getAllByRole('button');
    fireEvent.click(removeButtons[removeButtons.length - 1]);
    expect(onFilesSelected).toHaveBeenLastCalledWith([]);
  });

  it('shows error when file exceeds max size', () => {
    const onFilesSelected = vi.fn();
    renderWithProviders(
      <FileUpload onFilesSelected={onFilesSelected} maxSize={100} />
    );
    const input = document.querySelector('input[type="file"]');
    const file = new File(['x'.repeat(1000)], 'large.png', { type: 'image/png' });
    fireEvent.change(input!, { target: { files: [file] } });
    expect(screen.getByText(/exceeds maximum size/i)).toBeInTheDocument();
    expect(onFilesSelected).not.toHaveBeenCalled();
  });
});
