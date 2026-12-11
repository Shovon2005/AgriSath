import React from 'react';

interface PageHeaderProps {
  badge?: string;
  badgeIcon?: React.ReactNode;
  title: string;
  description: string;
  actions?: React.ReactNode;
}

export function PageHeader({
  badge,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-neutral-200">
      <div className="space-y-1 max-w-2xl">
        {badge && (
          <div className="text-[11px] font-semibold uppercase tracking-wider text-agri-700">
            {badge}
          </div>
        )}
        <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-neutral-600 leading-relaxed">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
