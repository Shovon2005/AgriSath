import Link from 'next/link';
import { cn } from '@/lib/cn';

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      <rect width="32" height="32" rx="9" className="fill-leaf" />
      <path d="M7 22c3.5-1.2 5.2-3.8 6-8 .5 3.2 2.2 5.5 5 6.5M13 14c0-3 1.3-5.5 4-7.5 1 3.5 0 6.5-2.5 8.5" stroke="rgb(var(--on-accent))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 25.5c6 .8 14 .8 20 0" stroke="rgb(var(--saffron-soft))" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('flex items-center gap-2.5 rounded-control', className)} aria-label="AgriSathi home">
      <LogoMark />
      <span className="font-display text-[22px] leading-none tracking-tight">
        Agri<span className="text-leaf">Sathi</span>
      </span>
    </Link>
  );
}
