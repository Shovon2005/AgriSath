'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';
import { clamp } from '@/lib/utils';
import { Field } from './Field';

export interface NumberFieldProps {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  hint?: string;
  error?: string;
  className?: string;
}

function decimals(step: number): number {
  const s = String(step);
  return s.includes('.') ? s.split('.')[1].length : 0;
}

export function NumberField({ label, value, onChange, unit, min, max, step = 1, placeholder, hint, error, className }: NumberFieldProps) {
  const nudge = (dir: 1 | -1) => {
    const base = value ?? min ?? 0;
    const next = Number((base + dir * step).toFixed(decimals(step)));
    onChange(clamp(next, min ?? -Infinity, max ?? Infinity));
  };
  const aside = min !== undefined && max !== undefined ? `${min}–${max}` : undefined;

  return (
    <Field label={label} hint={hint} error={error} aside={aside} className={className}>
      {({ id, describedBy, invalid }) => (
        <div
          className={cn(
            'flex h-10 items-stretch overflow-hidden rounded-control border bg-sunken/60 transition-shadow focus-within:shadow-focus',
            invalid ? 'border-clay' : 'border-line focus-within:border-leaf',
          )}
        >
          <input
            id={id}
            type="number"
            inputMode="decimal"
            value={value ?? ''}
            min={min}
            max={max}
            step={step}
            placeholder={placeholder}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
            className="tabular min-w-0 flex-1 bg-transparent px-3 font-mono text-sm text-ink outline-none placeholder:text-muted/60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          {unit && <span className="flex items-center border-l border-line px-2.5 font-mono text-[11px] text-muted">{unit}</span>}
          <div className="flex border-l border-line">
            <button type="button" tabIndex={-1} aria-label={`Decrease ${label}`} onClick={() => nudge(-1)} className="grid w-8 place-items-center text-muted hover:bg-sunken hover:text-ink">
              <Minus size={13} />
            </button>
            <button type="button" tabIndex={-1} aria-label={`Increase ${label}`} onClick={() => nudge(1)} className="grid w-8 place-items-center border-l border-line text-muted hover:bg-sunken hover:text-ink">
              <Plus size={13} />
            </button>
          </div>
        </div>
      )}
    </Field>
  );
}
