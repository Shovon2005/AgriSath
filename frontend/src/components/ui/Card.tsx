import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-white border border-neutral-200/90 rounded-xl p-5 shadow-xs',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn('pt-4 mt-4 border-t border-neutral-200/70 flex flex-wrap items-center justify-between gap-3', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps {
  icon?: React.ReactNode;
  iconBgClass?: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  className?: string;
}

export function CardHeader({
  icon,
  title,
  subtitle,
  badge,
  className,
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-start justify-between gap-3 pb-3.5 mb-4 border-b border-neutral-200/70',
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        {icon && <span className="text-neutral-500 mt-0.5 shrink-0">{icon}</span>}
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-neutral-900 tracking-tight m-0">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-neutral-500 m-0 mt-0.5 leading-snug">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {badge && <div className="shrink-0">{badge}</div>}
    </div>
  );
}
