'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** "drawer" slides in from the right on wide screens. */
  variant?: 'modal' | 'drawer';
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/** Built on the native <dialog>: free focus trap, Esc handling and inert background. */
export function Dialog({ open, onClose, title, description, variant = 'modal', children, footer, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="dialog-title"
      className={cn(
        'm-auto w-[min(92vw,40rem)] max-h-[88vh] overflow-hidden rounded-hero border border-line bg-card p-0 text-ink shadow-lift backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]',
        variant === 'drawer' && 'ml-auto mr-0 h-full max-h-none w-[min(100vw,34rem)] rounded-none rounded-l-hero',
        className,
      )}
    >
      {open && (
        <div className="flex max-h-[inherit] h-full flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h2 id="dialog-title" className="text-xl">
                {title}
              </h2>
              {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            </div>
            <button onClick={onClose} aria-label="Close dialog" className="grid h-8 w-8 place-items-center rounded-control text-muted hover:bg-sunken hover:text-ink">
              <X size={18} />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-6 py-3">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
