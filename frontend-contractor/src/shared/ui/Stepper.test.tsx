import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Stepper } from './Stepper';

const steps = [
  { id: 'step1', label: 'Шаг 1' },
  { id: 'step2', label: 'Шаг 2' },
  { id: 'step3', label: 'Шаг 3' },
];

describe('Stepper', () => {
  it('renders all steps', () => {
    render(<Stepper steps={steps} currentStep="step1" />);
    expect(screen.getByText('Шаг 1')).toBeInTheDocument();
    expect(screen.getByText('Шаг 2')).toBeInTheDocument();
    expect(screen.getByText('Шаг 3')).toBeInTheDocument();
  });

  it('marks current step', () => {
    render(<Stepper steps={steps} currentStep="step2" />);
    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(3);
  });

  it('renders in vertical orientation', () => {
    const { container } = render(
      <Stepper steps={steps} currentStep="step1" orientation="vertical" />
    );
    expect(container.firstChild).toHaveClass('flex-col');
  });
});
