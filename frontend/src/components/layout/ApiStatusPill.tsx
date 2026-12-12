'use client';

import { StatusDot, type Tone } from '@/components/ui';
import { useApiStatus, type ApiState } from './ApiStatusProvider';

const map: Record<ApiState, { tone: Tone; label: string }> = {
  checking: { tone: 'neutral', label: 'Connecting' },
  online: { tone: 'leaf', label: 'API online' },
  degraded: { tone: 'saffron', label: 'Model missing' },
  offline: { tone: 'clay', label: 'API offline' },
};

export function ApiStatusPill() {
  const { state, version, recheck } = useApiStatus();
  const { tone, label } = map[state];
  return (
    <button
      type="button"
      onClick={recheck}
      title={version ? `Backend v${version} — click to re-check` : 'Click to re-check'}
      className="hidden items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-xs text-muted hover:text-ink md:inline-flex"
    >
      <StatusDot tone={tone} pulse={state === 'online'} />
      {label}
    </button>
  );
}
