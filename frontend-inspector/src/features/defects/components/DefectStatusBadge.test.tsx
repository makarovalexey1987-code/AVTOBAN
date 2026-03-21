import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DefectStatusBadge } from './DefectStatusBadge';

describe('DefectStatusBadge', () => {
  it('renders status name', () => {
    render(
      <DefectStatusBadge status={{ name: 'Назначен', color: '#3B82F6' }} />
    );
    expect(screen.getByText('Назначен')).toBeInTheDocument();
  });

  it('uses default dash when status name is nullish', () => {
    render(<DefectStatusBadge status={{ name: undefined as unknown as string, color: '#000' }} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <DefectStatusBadge
        status={{ name: 'Test', color: '#000' }}
        className="custom-class"
      />
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('applies inline color styles', () => {
    const { container } = render(
      <DefectStatusBadge status={{ name: 'Test', color: '#EF4444' }} />
    );
    const span = container.firstChild as HTMLElement;
    expect(span.style.color).toBeTruthy();
    expect(span.style.backgroundColor).toBeTruthy();
  });
});
