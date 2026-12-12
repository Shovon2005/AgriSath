'use client';

import { createContext, useCallback, useContext, useId, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

interface TabsCtx {
  value: string;
  setValue: (v: string) => void;
  base: string;
}
const Ctx = createContext<TabsCtx | null>(null);
const useTabs = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('Tabs components must be used inside <Tabs>');
  return c;
};

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  className,
  children,
}: {
  value?: string;
  defaultValue: string;
  onValueChange?: (v: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const [inner, setInner] = useState(defaultValue);
  const base = useId();
  const current = value ?? inner;
  const setValue = useCallback(
    (v: string) => {
      setInner(v);
      onValueChange?.(v);
    },
    [onValueChange],
  );
  return (
    <Ctx.Provider value={{ value: current, setValue, base }}>
      <div className={className}>{children}</div>
    </Ctx.Provider>
  );
}

export function TabsList({ className, children, label }: { className?: string; children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const tabs = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? []);
    const i = tabs.findIndex((t) => t === document.activeElement);
    if (i < 0) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    if (next >= 0) {
      e.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    }
  };
  return (
    <div
      ref={ref}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]', className)}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({ value, children, count, className }: { value: string; children: React.ReactNode; count?: number; className?: string }) {
  const { value: current, setValue, base } = useTabs();
  const active = current === value;
  return (
    <button
      role="tab"
      type="button"
      id={`${base}-tab-${value}`}
      aria-selected={active}
      aria-controls={`${base}-panel-${value}`}
      tabIndex={active ? 0 : -1}
      onClick={() => setValue(value)}
      className={cn(
        'relative -mb-px flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus',
        active ? 'border-leaf text-ink' : 'border-transparent text-muted hover:text-ink',
        className,
      )}
    >
      {children}
      {count !== undefined && <span className="rounded-full bg-sunken px-1.5 font-mono text-[10px] text-muted">{count}</span>}
    </button>
  );
}

export function TabsContent({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  const { value: current, base } = useTabs();
  if (current !== value) return null;
  return (
    <div role="tabpanel" id={`${base}-panel-${value}`} aria-labelledby={`${base}-tab-${value}`} tabIndex={0} className={cn('animate-fade pt-6 focus-visible:outline-none', className)}>
      {children}
    </div>
  );
}
