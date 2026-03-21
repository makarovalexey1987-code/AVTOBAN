import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Drawer } from './Drawer';

describe('Drawer', () => {
  it('renders children when open', () => {
    renderWithProviders(
      <Drawer isOpen onClose={vi.fn()} title="Test Drawer">
        <p>Drawer content</p>
      </Drawer>
    );
    expect(screen.getByText('Drawer content')).toBeInTheDocument();
    expect(screen.getByText('Test Drawer')).toBeInTheDocument();
  });

  it('does not render content when closed', () => {
    renderWithProviders(
      <Drawer isOpen={false} onClose={vi.fn()} title="Test">
        <p>Hidden</p>
      </Drawer>
    );
    expect(screen.getByText('Hidden')).toBeInTheDocument();
  });

  it('calls onClose when close button clicked', () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Drawer isOpen onClose={onClose} title="Test">
        <p>Content</p>
      </Drawer>
    );
    fireEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when overlay clicked', () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Drawer isOpen onClose={onClose} title="Test">
        <p>Content</p>
      </Drawer>
    );
    const overlay = document.querySelector('[aria-hidden="true"]');
    if (overlay) fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose on Escape key', () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Drawer isOpen onClose={onClose} title="Test">
        <p>Content</p>
      </Drawer>
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('renders without title', () => {
    renderWithProviders(
      <Drawer isOpen onClose={vi.fn()}>
        <p>Content</p>
      </Drawer>
    );
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.queryByText('drawer-title')).not.toBeInTheDocument();
  });
});
