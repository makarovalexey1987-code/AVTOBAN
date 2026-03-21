import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Accordion } from './Accordion';

describe('Accordion', () => {
  it('renders title', () => {
    render(<Accordion title="Section title">Content</Accordion>);
    expect(screen.getByText('Section title')).toBeInTheDocument();
  });

  it('hides content by default', () => {
    render(<Accordion title="Title">Hidden content</Accordion>);
    expect(screen.getByText('Hidden content')).toBeInTheDocument();
  });

  it('expands and shows content when clicked', () => {
    render(<Accordion title="Title">Expandable content</Accordion>);
    const button = screen.getByRole('button', { name: /title/i });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('starts open when defaultOpen is true', () => {
    render(
      <Accordion title="Title" defaultOpen>
        Open content
      </Accordion>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('calls onToggle when toggled', () => {
    const onToggle = vi.fn();
    render(
      <Accordion title="Title" onToggle={onToggle}>
        Content
      </Accordion>
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenCalledWith(false);
  });
});
