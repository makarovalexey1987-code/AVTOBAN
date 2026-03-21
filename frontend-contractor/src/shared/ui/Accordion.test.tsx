import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Accordion, AccordionGroup } from './Accordion';

describe('Accordion', () => {
  it('renders title', () => {
    render(<Accordion title="Заголовок">Контент</Accordion>);
    expect(screen.getByText('Заголовок')).toBeInTheDocument();
  });

  it('hides content by default', () => {
    render(<Accordion title="Заголовок">Скрытый контент</Accordion>);
    expect(screen.getByText('Скрытый контент')).toBeInTheDocument();
  });

  it('toggles content on click', () => {
    render(<Accordion title="Заголовок">Контент</Accordion>);
    const button = screen.getByRole('button', { name: /заголовок/i });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens by default when defaultOpen is true', () => {
    render(
      <Accordion title="Заголовок" defaultOpen>
        Контент
      </Accordion>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('calls onToggle when toggled', () => {
    const onToggle = vi.fn();
    render(
      <Accordion title="Заголовок" onToggle={onToggle}>
        Контент
      </Accordion>
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenCalledWith(false);
  });
});

describe('AccordionGroup', () => {
  it('renders children', () => {
    render(
      <AccordionGroup>
        <Accordion title="A">A content</Accordion>
        <Accordion title="B">B content</Accordion>
      </AccordionGroup>
    );
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('B')).toBeInTheDocument();
  });
});
