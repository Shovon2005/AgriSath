'use client';

import { RotateCcw } from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { FarmScenario } from '@/types/api';

export function ScenarioPicker({
  scenarios,
  loading,
  active,
  onPick,
  onReset,
}: {
  scenarios: FarmScenario[];
  loading: boolean;
  active?: string;
  onPick: (s: FarmScenario) => void;
  onReset: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Start from a preset</h2>
        <Button size="sm" variant="ghost" leadingIcon={<RotateCcw size={13} />} onClick={onReset}>
          Reset to baseline
        </Button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {loading && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-44 shrink-0" />)}
        {scenarios.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => onPick(s)}
            aria-pressed={active === s.key}
            className={cn(
              'w-48 shrink-0 rounded-card border p-3 text-left transition-colors focus-visible:outline-none focus-visible:shadow-focus',
              active === s.key ? 'border-leaf bg-leaf-soft' : 'border-line bg-card hover:border-leaf/50',
            )}
          >
            <span className="block text-[11px] font-medium uppercase tracking-wider text-muted">{s.category}</span>
            <span className="mt-0.5 block font-display text-base leading-tight">{s.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
