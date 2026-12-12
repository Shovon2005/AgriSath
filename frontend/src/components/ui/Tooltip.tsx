'use client';

import { useId, useState } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Tooltip({ content, children, className }: { content: React.ReactNode; children: React.ReactNode; className?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined} className="inline-flex">
        {children}
      </span>
      {open && (
        <span
          role="tooltip"
          id={id}
          className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-[16rem] -translate-x-1/2 animate-pop rounded-control bg-ink px-2.5 py-1.5 text-xs leading-snug text-surface shadow-lift"
        >
          {content}
        </span>
      )}
    </span>
  );
}

/** Small ⓘ icon with an explanatory tooltip. */
export function InfoHint({ children, label = 'More information' }: { children: React.ReactNode; label?: string }) {
  return (
    <Tooltip content={children}>
      <button type="button" aria-label={label} className="grid h-4 w-4 place-items-center rounded-full text-muted hover:text-ink">
        <Info size={14} />
      </button>
    </Tooltip>
  );
}
