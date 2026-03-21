import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs } from './Tabs';

const tabs = [
  { id: 'tab1', label: 'Вкладка 1', content: <p>Контент 1</p> },
  { id: 'tab2', label: 'Вкладка 2', content: <p>Контент 2</p> },
];

describe('Tabs', () => {
  it('renders tabs', () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByText('Вкладка 1')).toBeInTheDocument();
    expect(screen.getByText('Вкладка 2')).toBeInTheDocument();
  });

  it('shows first tab content by default', () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByText('Контент 1')).toBeVisible();
  });

  it('switches content on tab click', () => {
    render(<Tabs tabs={tabs} />);
    fireEvent.click(screen.getByText('Вкладка 2'));
    expect(screen.getByText('Контент 2')).toBeInTheDocument();
  });

  it('calls onChange when tab changes', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} onChange={onChange} />);
    fireEvent.click(screen.getByText('Вкладка 2'));
    expect(onChange).toHaveBeenCalledWith('tab2');
  });

  it('uses defaultTab when provided', () => {
    render(<Tabs tabs={tabs} defaultTab="tab2" />);
    expect(screen.getByText('Контент 2')).toBeInTheDocument();
  });
});
