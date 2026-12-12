'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, FileText, Search } from 'lucide-react';
import { cn } from '@/lib/cn';
import { NAV_ITEMS, SECONDARY_NAV } from '@/lib/constants';
import { Kbd } from '@/components/ui';
import { useTheme } from './ThemeProvider';

interface Command {
  id: string;
  label: string;
  hint?: string;
  run: () => void;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { setChoice } = useTheme();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState('');
  const [index, setIndex] = useState(0);

  const commands = useMemo<Command[]>(
    () => [
      ...[...NAV_ITEMS, ...SECONDARY_NAV].map((n) => ({ id: n.href, label: `Go to ${n.label}`, hint: n.hint, run: () => router.push(n.href) })),
      { id: 'new', label: 'Start a new assessment', hint: 'Open the Studio', run: () => router.push('/studio') },
      { id: 'theme-light', label: 'Theme: light', run: () => setChoice('light') },
      { id: 'theme-dark', label: 'Theme: dark', run: () => setChoice('dark') },
      { id: 'theme-system', label: 'Theme: follow system', run: () => setChoice('system') },
    ],
    [router, setChoice],
  );

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? commands.filter((c) => `${c.label} ${c.hint ?? ''}`.toLowerCase().includes(t)) : commands;
  }, [commands, q]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      setQ('');
      setIndex(0);
      el.showModal();
    }
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => setIndex(0), [q]);

  const choose = (c?: Command) => {
    if (!c) return;
    onClose();
    c.run();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      aria-label="Command palette"
      className="mt-[12vh] w-[min(92vw,34rem)] overflow-hidden rounded-hero border border-line bg-card p-0 text-ink shadow-lift backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search size={16} className="text-muted" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') (e.preventDefault(), setIndex((i) => Math.min(results.length - 1, i + 1)));
            if (e.key === 'ArrowUp') (e.preventDefault(), setIndex((i) => Math.max(0, i - 1)));
            if (e.key === 'Enter') (e.preventDefault(), choose(results[index]));
          }}
          placeholder="Type a command or page name…"
          aria-label="Search commands"
          className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
        />
        <Kbd>esc</Kbd>
      </div>
      <ul role="listbox" aria-label="Commands" className="max-h-[50vh] overflow-y-auto p-2">
        {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">No matching commands.</li>}
        {results.map((c, i) => (
          <li key={c.id} role="option" aria-selected={i === index}>
            <button
              type="button"
              onMouseEnter={() => setIndex(i)}
              onClick={() => choose(c)}
              className={cn('flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left text-sm', i === index ? 'bg-leaf-soft text-leaf-deep' : 'text-ink')}
            >
              <FileText size={15} className="shrink-0 text-muted" />
              <span className="flex-1">
                {c.label}
                {c.hint && <span className="ml-2 text-xs text-muted">{c.hint}</span>}
              </span>
              {i === index && <CornerDownLeft size={14} className="text-muted" />}
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
