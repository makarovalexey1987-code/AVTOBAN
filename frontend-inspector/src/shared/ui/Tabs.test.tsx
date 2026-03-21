import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs } from './Tabs';

const mockTabs = [
  { id: 'tab1', label: 'Tab 1', content: <div>Content 1</div> },
  { id: 'tab2', label: 'Tab 2', content: <div>Content 2</div> },
];

describe('Tabs', () => {
  it('renders first tab by default', () => {
    render(<Tabs tabs={mockTabs} />);
    expect(screen.getByText('Content 1')).toBeInTheDocument();
    expect(screen.queryByText('Content 2')).not.toBeVisible();
  });

  it('switches content when tab is clicked', () => {
    render(<Tabs tabs={mockTabs} />);
    fireEvent.click(screen.getByRole('tab', { name: /tab 2/i }));
    expect(screen.getByText('Content 2')).toBeInTheDocument();
  });

  it('calls onChange when tab changes', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={mockTabs} onChange={onChange} />);
    fireEvent.click(screen.getByRole('tab', { name: /tab 2/i }));
    expect(onChange).toHaveBeenCalledWith('tab2');
  });

  it('uses defaultTab when provided', () => {
    render(<Tabs tabs={mockTabs} defaultTab="tab2" />);
    expect(screen.getByText('Content 2')).toBeInTheDocument();
  });

  it('has tablist role', () => {
    render(<Tabs tabs={mockTabs} />);
    expect(screen.getByRole('tablist')).toBeInTheDocument();
  });
});
