import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs } from './Tabs';

const tabs = [
  { id: 'tab1', label: 'Вкладка 1', content: <div>Контент 1</div> },
  { id: 'tab2', label: 'Вкладка 2', content: <div>Контент 2</div> },
  { id: 'tab3', label: 'Вкладка 3', content: <div>Контент 3</div> },
];

describe('Tabs', () => {
  it('renders first tab by default', () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByText('Контент 1')).toBeInTheDocument();
    expect(screen.getByText('Контент 2')).toBeInTheDocument();
    expect(screen.getByText('Контент 3')).toBeInTheDocument();
  });

  it('renders with defaultTab', () => {
    render(<Tabs tabs={tabs} defaultTab="tab2" />);
    expect(screen.getByRole('tab', { name: /вкладка 2/i })).toHaveAttribute('aria-selected', 'true');
  });

  it('switches tab on click', () => {
    render(<Tabs tabs={tabs} />);
    fireEvent.click(screen.getByRole('tab', { name: /вкладка 2/i }));
    expect(screen.getByRole('tab', { name: /вкладка 2/i })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: /вкладка 3/i }));
    expect(screen.getByRole('tab', { name: /вкладка 3/i })).toHaveAttribute('aria-selected', 'true');
  });

  it('calls onChange when tab changes', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} onChange={onChange} />);
    fireEvent.click(screen.getByRole('tab', { name: /вкладка 2/i }));
    expect(onChange).toHaveBeenCalledWith('tab2');
  });
});
