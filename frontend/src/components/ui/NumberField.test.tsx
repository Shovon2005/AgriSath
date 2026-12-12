import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NumberField } from './NumberField';

describe('NumberField', () => {
  it('labels the input and shows the range and unit', () => {
    render(<NumberField label="Nitrogen" unit="mg/kg" min={0} max={300} value={90} onChange={() => {}} />);
    expect(screen.getByLabelText('Nitrogen')).toHaveValue(90);
    expect(screen.getByText('0–300')).toBeInTheDocument();
    expect(screen.getByText('mg/kg')).toBeInTheDocument();
  });
  it('steps and clamps to the max', async () => {
    const onChange = vi.fn();
    render(<NumberField label="pH" min={0} max={14} step={0.1} value={13.95} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Increase pH' }));
    expect(onChange).toHaveBeenCalledWith(14);
  });
  it('emits undefined when cleared', async () => {
    const onChange = vi.fn();
    render(<NumberField label="N" value={5} onChange={onChange} />);
    await userEvent.clear(screen.getByLabelText('N'));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });
  it('announces errors accessibly', () => {
    render(<NumberField label="N" value={500} onChange={() => {}} error="Too high" />);
    const input = screen.getByLabelText('N');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Too high');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
  });
});
