import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Field } from './Field';

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

export function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
  error,
  className,
}: {
  label: string;
  value: T | undefined;
  onChange: (v: T) => void;
  options: Option<T>[];
  hint?: string;
  error?: string;
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <select
            id={id}
            value={value ?? ''}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value as T)}
            className={cn(
              'h-10 w-full appearance-none rounded-control border bg-sunken/60 pl-3 pr-9 text-sm outline-none transition-shadow focus:shadow-focus',
              invalid ? 'border-clay' : 'border-line focus:border-leaf',
            )}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
        </div>
      )}
    </Field>
  );
}
