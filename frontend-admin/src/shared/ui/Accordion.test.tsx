import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Accordion, AccordionGroup } from './Accordion';

describe('Accordion', () => {
  it('renders title and children', () => {
    render(
      <Accordion title="Заголовок">
        <p>Содержимое</p>
      </Accordion>
    );
    expect(screen.getByText('Заголовок')).toBeInTheDocument();
    expect(screen.getByText('Содержимое')).toBeInTheDocument();
  });

  it('is collapsed by default', () => {
    render(
      <Accordion title="Заголовок">
        <p>Содержимое</p>
      </Accordion>
    );
    const button = screen.getByRole('button', { name: /заголовок/i });
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('expands on click', () => {
    render(
      <Accordion title="Заголовок">
        <p>Содержимое</p>
      </Accordion>
    );
    const button = screen.getByRole('button', { name: /заголовок/i });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('calls onToggle when toggled', () => {
    const onToggle = vi.fn();
    render(
      <Accordion title="Заголовок" onToggle={onToggle}>
        <p>Содержимое</p>
      </Accordion>
    );
    fireEvent.click(screen.getByRole('button', { name: /заголовок/i }));
    expect(onToggle).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('button', { name: /заголовок/i }));
    expect(onToggle).toHaveBeenCalledWith(false);
  });

  it('can be defaultOpen', () => {
    render(
      <Accordion title="Заголовок" defaultOpen>
        <p>Содержимое</p>
      </Accordion>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('AccordionGroup', () => {
  it('renders children', () => {
    render(
      <AccordionGroup>
        <Accordion title="Заголовок A">Контент A</Accordion>
        <Accordion title="Заголовок B">Контент B</Accordion>
      </AccordionGroup>
    );
    expect(screen.getByText('Заголовок A')).toBeInTheDocument();
    expect(screen.getByText('Заголовок B')).toBeInTheDocument();
    expect(screen.getByText('Контент A')).toBeInTheDocument();
    expect(screen.getByText('Контент B')).toBeInTheDocument();
  });
});
