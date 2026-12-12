'use client';

import { RefreshCw } from 'lucide-react';
import { Button, Callout } from '@/components/ui';
import { useApiStatus } from './ApiStatusProvider';

export function ApiOfflineBanner() {
  const { state, recheck } = useApiStatus();
  if (state !== 'offline' && state !== 'degraded') return null;
  return (
    <div className="no-print border-b border-clay/30 bg-clay-soft/70">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <p className="text-sm">
          {state === 'offline' ? (
            <>
              <strong className="font-semibold">Backend unreachable.</strong> Start it with <code className="rounded bg-sunken px-1.5 py-0.5 font-mono text-xs">make run-backend</code> — pages that need live data will stay empty until then.
            </>
          ) : (
            <>
              <strong className="font-semibold">Models not loaded.</strong> Run <code className="rounded bg-sunken px-1.5 py-0.5 font-mono text-xs">make train</code> to build them.
            </>
          )}
        </p>
        <Button size="sm" variant="secondary" leadingIcon={<RefreshCw size={13} />} onClick={recheck}>
          Retry
        </Button>
      </div>
    </div>
  );
}
