'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Command, Menu, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { NAV_ITEMS, SECONDARY_NAV } from '@/lib/constants';
import { Button, Kbd } from '@/components/ui';
import { ApiStatusPill } from './ApiStatusPill';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Primary" className="ml-6 hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn('relative rounded-control px-3 py-2 text-sm font-medium transition-colors', active ? 'text-ink' : 'text-muted hover:text-ink')}
              >
                {item.label}
                {active && <span className="absolute inset-x-3 -bottom-[17px] h-0.5 rounded-full bg-leaf" />}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ApiStatusPill />
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden items-center gap-2 rounded-control border border-line bg-card px-2.5 py-1.5 text-xs text-muted hover:text-ink md:inline-flex"
            aria-label="Open command palette"
          >
            <Command size={13} />
            Search
            <Kbd>⌘K</Kbd>
          </button>
          <ThemeToggle className="hidden sm:inline-flex" />
          <Button href="/studio" size="sm" className="hidden sm:inline-flex">
            New assessment
          </Button>
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-control border border-line bg-card lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="animate-fade border-t border-line bg-surface lg:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {[...NAV_ITEMS, ...SECONDARY_NAV].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                className={cn('rounded-control px-3 py-3', isActive(pathname, item.href) ? 'bg-leaf-soft text-leaf-deep' : 'hover:bg-sunken')}
              >
                <span className="block font-medium">{item.label}</span>
                <span className="block text-xs text-muted">{item.hint}</span>
              </Link>
            ))}
            <div className="mt-3 flex items-center justify-between border-t border-line pt-4">
              <ThemeToggle />
              <Button href="/studio" size="sm" onClick={() => setOpen(false)}>
                New assessment
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
