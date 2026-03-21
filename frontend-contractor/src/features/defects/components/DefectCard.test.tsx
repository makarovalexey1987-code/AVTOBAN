import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DefectCard } from './DefectCard';
import { mockDefect, mockDefectInProgress, mockDefectNew } from '@/test/mocks/data';

vi.mock('@/shared/hooks/useMediaQuery', () => ({
  useIsMobile: () => false,
}));

describe('DefectCard', () => {
  it('renders defect title', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect} />
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefect.title)).toBeInTheDocument();
  });

  it('renders status badge for assigned', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect} />
      </MemoryRouter>
    );
    expect(screen.getByText('Назначено')).toBeInTheDocument();
  });

  it('renders status badge for in_progress', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefectInProgress} />
      </MemoryRouter>
    );
    expect(screen.getByText('В работе')).toBeInTheDocument();
  });

  it('renders status badge for under_review', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={{ ...mockDefectInProgress, id: 'review-1', status: 'under_review' }} />
      </MemoryRouter>
    );
    expect(screen.getByText('На проверке')).toBeInTheDocument();
  });

  it('renders link to defect detail', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect} />
      </MemoryRouter>
    );
    expect(screen.getByRole('link')).toHaveAttribute('href', '/defects/1');
  });

  it('renders without swipe actions when showSwipeActions is false', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect} showSwipeActions={false} />
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefect.title)).toBeInTheDocument();
  });

  it('renders without swipe for non-assigned status', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefectInProgress} />
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefectInProgress.title)).toBeInTheDocument();
  });

  it('renders status badge for new', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefectNew} />
      </MemoryRouter>
    );
    expect(screen.getByText('Новый')).toBeInTheDocument();
  });

  it('shows open action and hides workflow actions for new when callbacks are provided', () => {
    const onAccept = vi.fn();
    const onDispute = vi.fn();
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefectNew} onAccept={onAccept} onDispute={onDispute} showSwipeActions={false} />
      </MemoryRouter>
    );
    expect(screen.getByTestId('defect-open-tile')).toBeInTheDocument();
    expect(screen.queryByTestId('defect-accept-tile')).not.toBeInTheDocument();
    expect(screen.queryByTestId('defect-dispute-tile')).not.toBeInTheDocument();
  });

  it('shows accept and dispute actions on tile when callbacks are provided for assigned', () => {
    const onAccept = vi.fn();
    const onDispute = vi.fn();
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect} onAccept={onAccept} onDispute={onDispute} showSwipeActions={false} />
      </MemoryRouter>
    );
    expect(screen.getByTestId('defect-accept-tile')).toBeInTheDocument();
    expect(screen.getByTestId('defect-dispute-tile')).toBeInTheDocument();
  });

  it('does not show tile actions for assigned when callbacks are omitted', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect} showSwipeActions={false} />
      </MemoryRouter>
    );
    expect(screen.queryByTestId('defect-accept-tile')).not.toBeInTheDocument();
    expect(screen.queryByTestId('defect-dispute-tile')).not.toBeInTheDocument();
  });

  it('shows submit resolution on tile when callback is provided for in_progress', () => {
    const onSubmitResolution = vi.fn();
    render(
      <MemoryRouter>
        <DefectCard
          defect={mockDefectInProgress}
          onSubmitResolution={onSubmitResolution}
          showSwipeActions={false}
        />
      </MemoryRouter>
    );
    expect(screen.getByTestId('defect-submit-resolution-tile')).toBeInTheDocument();
  });

  it('compact table row shows Open button when no workflow actions', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefectInProgress} compact showSwipeActions={false} />
      </MemoryRouter>
    );
    expect(screen.getByTestId('defect-open-compact')).toBeInTheDocument();
    expect(screen.queryByTestId('defect-accept-tile')).not.toBeInTheDocument();
  });

  it('grid tile shows Open button when no workflow actions', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefectInProgress} layout="grid" showSwipeActions={false} />
      </MemoryRouter>
    );
    expect(screen.getByTestId('defect-open-tile')).toBeInTheDocument();
    expect(screen.queryByTestId('defect-accept-tile')).not.toBeInTheDocument();
  });

  it('grid layout keeps detail link and tile actions for assigned', () => {
    const onAccept = vi.fn();
    const onDispute = vi.fn();
    render(
      <MemoryRouter>
        <DefectCard
          defect={mockDefect}
          layout="grid"
          onAccept={onAccept}
          onDispute={onDispute}
          showSwipeActions={false}
        />
      </MemoryRouter>
    );
    expect(screen.getByRole('link')).toHaveAttribute('href', '/defects/1');
    expect(screen.getByTestId('defect-accept-tile')).toBeInTheDocument();
    expect(screen.getByTestId('defect-dispute-tile')).toBeInTheDocument();
  });
});
