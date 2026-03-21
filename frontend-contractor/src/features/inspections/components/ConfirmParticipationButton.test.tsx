import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmParticipationButton } from './ConfirmParticipationButton';

describe('ConfirmParticipationButton', () => {
  it('renders button text', () => {
    render(<ConfirmParticipationButton onClick={vi.fn()} />);
    expect(screen.getByText('Подтвердить участие')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<ConfirmParticipationButton onClick={onClick} />);
    fireEvent.click(screen.getByText('Подтвердить участие'));
    expect(onClick).toHaveBeenCalled();
  });

  it('is disabled when disabled prop is true', () => {
    render(<ConfirmParticipationButton onClick={vi.fn()} disabled />);
    expect(screen.getByText('Подтвердить участие')).toBeDisabled();
  });
});
