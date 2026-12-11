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
    <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
          <WifiOff className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-extrabold text-rose-900">Backend Service Unavailable</h3>
          <p className="text-xs text-rose-800 leading-relaxed">{message}</p>
          <p className="text-[11px] font-mono text-rose-700">
            Start backend: cd backend &amp;&amp; python app.py
          </p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          className="border-rose-300 text-rose-800 hover:bg-rose-100 shrink-0"
        >
          Retry Connection
        </Button>
      )}
    </div>
  );
}
