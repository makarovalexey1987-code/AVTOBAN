import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FileUpload } from './FileUpload';

describe('FileUpload', () => {
  it('renders drop zone text', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} />);
    expect(screen.getByText(/drag and drop files here/i)).toBeInTheDocument();
  });

  it('calls onFilesSelected when file selected', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} />);
    const input = document.querySelector('input[type="file"]');
    if (!input) throw new Error('Input not found');

    const file = new File(['content'], 'test.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFilesSelected).toHaveBeenCalledWith([file]);
  });

  it('shows selected file name', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} />);
    const input = document.querySelector('input[type="file"]');
    if (!input) throw new Error('Input not found');

    const file = new File(['content'], 'document.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(screen.getByText('document.pdf')).toBeInTheDocument();
  });

  it('removes file when remove button clicked', () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload onFilesSelected={onFilesSelected} />);
    const input = document.querySelector('input[type="file"]');
    if (!input) throw new Error('Input not found');

    const file = new File(['content'], 'test.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFilesSelected).toHaveBeenCalledWith([file]);

    const removeBtn = screen.getByRole('button');
    fireEvent.click(removeBtn);
    expect(onFilesSelected).toHaveBeenLastCalledWith([]);
  });
});
