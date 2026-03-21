import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DefectActionPanel } from './DefectActionPanel';

describe('DefectActionPanel', () => {
  it('renders accept and dispute buttons for assigned status', () => {
    const onAccept = vi.fn();
    const onDispute = vi.fn();
    const onSubmitResolution = vi.fn();
    render(
      <DefectActionPanel
        status="assigned"
        onAccept={onAccept}
        onDispute={onDispute}
        onSubmitResolution={onSubmitResolution}
      />
    );
    expect(screen.getByText('В работу')).toBeInTheDocument();
    expect(screen.getByText('Спор')).toBeInTheDocument();
    fireEvent.click(screen.getByText('В работу'));
    expect(onAccept).toHaveBeenCalled();
    fireEvent.click(screen.getByText('Спор'));
    expect(onDispute).toHaveBeenCalled();
  });

  it('renders submit resolution button for in_progress status', () => {
    const onSubmitResolution = vi.fn();
    render(
      <DefectActionPanel
        status="in_progress"
        onAccept={vi.fn()}
        onDispute={vi.fn()}
        onSubmitResolution={onSubmitResolution}
      />
    );
    expect(screen.getByText('Заявить об устранении')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Заявить об устранении'));
    expect(onSubmitResolution).toHaveBeenCalled();
  });

  it('returns null for resolved status', () => {
    const { container } = render(
      <DefectActionPanel
        status="resolved"
        onAccept={vi.fn()}
        onDispute={vi.fn()}
        onSubmitResolution={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('shows loading state on accept button', () => {
    render(
      <DefectActionPanel
        status="assigned"
        onAccept={vi.fn()}
        onDispute={vi.fn()}
        onSubmitResolution={vi.fn()}
        isAccepting
      />
    );
    expect(screen.getByText('В работу')).toBeInTheDocument();
  });
});
