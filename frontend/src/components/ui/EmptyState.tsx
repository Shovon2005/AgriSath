import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="surface-card p-8 sm:p-10 text-center flex flex-col items-center justify-center gap-3.5 max-w-lg mx-auto">
      <div className="text-neutral-400">{icon}</div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-neutral-900">{title}</h3>
        <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">{description}</p>
      </div>
      {actionLabel && actionHref && (
        <Link href={actionHref}>
          <Button variant="primary" size="sm">
            {actionLabel}
          </Button>
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
