import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AcceptWorkButton } from './AcceptWorkButton';

describe('AcceptWorkButton', () => {
  it('renders button text', () => {
    render(<AcceptWorkButton onClick={vi.fn()} />);
    expect(screen.getByText('В работу')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<AcceptWorkButton onClick={onClick} />);
    fireEvent.click(screen.getByText('В работу'));
    expect(onClick).toHaveBeenCalled();
  });

  it('is disabled when disabled prop is true', () => {
    render(<AcceptWorkButton onClick={vi.fn()} disabled />);
    expect(screen.getByText('В работу')).toBeDisabled();
  });
});
