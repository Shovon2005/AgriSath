'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sprout, Menu, X } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Overview' },
  { href: '/workbench', label: 'Workbench' },
  { href: '/result', label: 'Advisory' },
  { href: '/history', label: 'History' },
  { href: '/benchmarks', label: 'Benchmarks' },
  { href: '/crops', label: 'Crops' },
  { href: '/methodology', label: 'Methodology' },
  { href: '/report-card', label: 'Report Card' },
];

export function Navbar() {
  const pathname = usePathname();
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [apiVersion, setApiVersion] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const verifyConnection = async () => {
      try {
        const res = await api.checkHealth();
        if (isMounted) {
          if (res.status === 'healthy' || res.status === 'success' || res.model_loaded) {
            setApiStatus('connected');
            setApiVersion(res.version ? `v${res.version}` : 'v2.0');
          } else {
            setApiStatus('disconnected');
          }
        }
      } catch {
        if (isMounted) {
          setApiStatus('disconnected');
        }
      }
    };

    verifyConnection();
    const interval = setInterval(verifyConnection, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8 min-w-0">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-md bg-agri-700 text-white flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
            <span className="text-base font-bold text-neutral-900 tracking-tight">
              AgriSathi
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 h-14" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'h-full inline-flex items-center px-2.5 text-xs font-medium border-b-2 transition-colors',
                    active
                      ? 'border-agri-700 text-neutral-950 font-semibold'
                      : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            className={cn(
              'text-[11px] font-mono px-2 py-0.5 rounded border',
              apiStatus === 'connected'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : apiStatus === 'checking'
                ? 'bg-neutral-100 text-neutral-600 border-neutral-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            )}
            title={
              apiStatus === 'disconnected'
                ? 'Start Flask backend on port 5001'
                : 'Backend API connection status'
            }
          >
            {apiStatus === 'connected'
              ? `API ${apiVersion}`
              : apiStatus === 'checking'
              ? 'API...'
              : 'API Offline'}
          </span>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-1.5 rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'block px-3 py-2 rounded-md text-sm font-medium',
                  active
                    ? 'bg-agri-50 text-agri-800 font-semibold'
                    : 'text-neutral-700 hover:bg-neutral-100'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
