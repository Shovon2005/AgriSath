import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  requiredStar?: boolean;
  options: { value: string; label: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, requiredStar, options, id, ...props }, ref) => {
    const selectId = id || `select-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <label
          htmlFor={selectId}
          className="text-xs font-medium text-neutral-700 flex items-center"
        >
          {label}
          {requiredStar && <span className="text-rose-600 ml-0.5">*</span>}
        </label>

        <div className="relative flex items-center w-full">
          <select
            ref={ref}
            id={selectId}
            className={cn(
              'w-full h-10 bg-white border rounded-lg text-neutral-900 text-sm px-3 pr-9 appearance-none cursor-pointer transition-colors duration-150 outline-none',
              error
                ? 'border-rose-500 bg-rose-50/30 focus:ring-2 focus:ring-rose-500/15'
                : 'border-neutral-300 hover:border-neutral-400 focus:border-agri-700 focus:ring-2 focus:ring-agri-600/15',
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>

        {error && <span className="text-xs text-rose-600 font-medium">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
