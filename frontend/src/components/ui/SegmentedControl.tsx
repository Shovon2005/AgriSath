'use client';

import { useId } from 'react';
import { cn } from '@/lib/cn';
import type { Option } from './SelectField';

export function SegmentedControl<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
  hideLabel,
}: {
  label: string;
  value: T | undefined;
  onChange: (v: T) => void;
  options: Option<T>[];
  className?: string;
  hideLabel?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className={cn('min-w-0 space-y-1.5', className)}>
      <legend className={cn('text-[13px] font-medium', hideLabel && 'sr-only')}>{label}</legend>
      <div className="flex w-full gap-0.5 overflow-x-auto rounded-control border border-line bg-sunken/60 p-0.5 [scrollbar-width:none]">
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              className={cn(
                'relative flex-1 cursor-pointer whitespace-nowrap rounded-[5px] px-3 py-1.5 text-center text-[13px] font-medium transition-colors has-[:focus-visible]:shadow-focus',
                checked ? 'bg-card text-ink shadow-card' : 'text-muted hover:text-ink',
              )}
            >
              <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
