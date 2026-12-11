import React from 'react';
import { cn } from '@/lib/utils';

export interface InputWithUnitProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  unit?: string;
  error?: string;
  requiredStar?: boolean;
  optionalTag?: boolean;
  helperText?: string;
}

export const InputWithUnit = React.forwardRef<HTMLInputElement, InputWithUnitProps>(
  (
    {
      className,
      label,
      unit,
      error,
      requiredStar,
      optionalTag,
      helperText,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-neutral-700 flex items-center justify-between"
        >
          <span>
            {label}
            {requiredStar && <span className="text-rose-600 ml-0.5">*</span>}
          </span>
          {optionalTag && (
            <span className="text-[11px] font-normal text-neutral-400">Optional</span>
          )}
        </label>

        <div className="relative flex items-center w-full">
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full h-10 bg-white border rounded-lg text-neutral-900 text-sm font-mono tabular-nums transition-colors duration-150 outline-none',
              unit ? 'pl-3 pr-14' : 'px-3',
              error
                ? 'border-rose-500 bg-rose-50/30 focus:ring-2 focus:ring-rose-500/15'
                : 'border-neutral-300 hover:border-neutral-400 focus:border-agri-700 focus:ring-2 focus:ring-agri-600/15',
              className
            )}
            {...props}
          />
          {unit && (
            <span className="absolute right-2 px-1.5 py-0.5 bg-neutral-100 border border-neutral-200 text-neutral-600 font-medium text-[11px] rounded pointer-events-none select-none">
              {unit}
            </span>
          )}
        </div>

        {error ? (
          <span className="text-xs text-rose-600 font-medium">{error}</span>
        ) : helperText ? (
          <span className="text-xs text-slate-500">{helperText}</span>
        ) : null}
      </div>
    );
  }
);

InputWithUnit.displayName = 'InputWithUnit';
