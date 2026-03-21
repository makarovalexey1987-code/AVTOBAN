import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { InspectionsPage } from './InspectionsPage';
import { mockInspectionInvite } from '@/test/mocks/data';
import { renderWithProviders } from '@/test/test-utils';

vi.mock('../hooks/useInspectionInvites', () => ({
  useInspectionInvites: () => ({
    data: [mockInspectionInvite],
    isLoading: false,
  }),
  useConfirmParticipation: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

vi.mock('@/shared/hooks/useMediaQuery', () => ({ useIsMobile: () => false }));
vi.mock('@/shared/hooks/useTheme', () => ({ useTheme: () => ({ theme: 'light', toggleTheme: vi.fn() }) }));
vi.mock('@/shared/hooks/usePullToRefresh', () => ({
  usePullToRefresh: () => ({ isRefreshing: false, pullDistance: 0, handlers: {} }),
}));

vi.mock('@/app/providers', () => ({
  useAuthContext: () => ({ logout: vi.fn() }),
}));

describe('InspectionsPage', () => {
  it('renders filters and invite card when data provided', () => {
    renderWithProviders(<InspectionsPage />, { initialEntries: ['/inspections'] });
    expect(screen.getByPlaceholderText(/Поиск по объекту/)).toBeInTheDocument();
    expect(screen.getByText(mockInspectionInvite.inspection.object.name)).toBeInTheDocument();
  });

  it('shows empty state when search matches nothing', () => {
    renderWithProviders(<InspectionsPage />, {
      initialEntries: ['/inspections?search=__nomatch__'],
    });
    expect(screen.getByText('Ничего не найдено')).toBeInTheDocument();
  });
});
