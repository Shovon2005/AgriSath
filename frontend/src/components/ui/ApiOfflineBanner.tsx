import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ApiOfflineBannerProps {
  message?: string;
  onRetry?: () => void;
}

export function ApiOfflineBanner({
  message = 'Unable to reach the AgriSathi Flask API on port 5001.',
  onRetry,
}: ApiOfflineBannerProps) {
  return (
    <div className="rounded-lg border border-rose-200 border-l-4 border-l-rose-600 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <WifiOff className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-neutral-900">Backend Service Unavailable</h3>
          <p className="text-xs text-neutral-600">{message}</p>
          <p className="text-[11px] font-mono text-neutral-500">
            cd backend &amp;&amp; python app.py
          </p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          className="shrink-0"
        >
          Retry
        </Button>
      )}
    </div>
  );
}
