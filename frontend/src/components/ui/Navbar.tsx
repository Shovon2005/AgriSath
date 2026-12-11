'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sprout,
  SlidersHorizontal,
  LayoutDashboard,
  History,
  BarChart3,
  BookOpen,
  GitBranch,
  Wifi,
  WifiOff,
  Menu,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Decision Studio', icon: SlidersHorizontal },
  { href: '/result', label: 'Advisory', icon: LayoutDashboard },
  { href: '/history', label: 'History', icon: History },
  { href: '/benchmarks', label: 'Benchmarks', icon: BarChart3 },
  { href: '/crops', label: 'Crops Guide', icon: BookOpen },
  { href: '/methodology', label: 'Methodology', icon: GitBranch },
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
            setApiVersion(res.version ? `v${res.version}` : 'v2.0.0');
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
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-agri-700 to-emerald-500 text-white flex items-center justify-center shadow-sm shadow-agri-700/20 group-hover:scale-105 transition-transform">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold text-slate-900 tracking-tight leading-none block">
              AgriSathi
            </span>
            <span className="text-[10px] font-bold text-agri-700 uppercase tracking-wider block mt-0.5">
              XAI Precision Agriculture
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all',
                  active
                    ? 'bg-emerald-50 text-agri-800 border border-emerald-200/80 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                )}
              >
                <Icon className={cn('w-3.5 h-3.5', active ? 'text-agri-700' : 'text-slate-400')} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {apiStatus === 'connected' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <Wifi className="w-3 h-3 text-emerald-600 hidden sm:inline" />
              <span className="hidden sm:inline">API {apiVersion}</span>
              <span className="sm:hidden">Live</span>
            </div>
          ) : apiStatus === 'checking' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Connecting</span>
            </div>
          ) : (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200/80 text-rose-800 text-[11px] font-bold"
              title="Start Flask backend on port 5001"
            >
              <WifiOff className="w-3 h-3 text-rose-600" />
              <span>Offline</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-md">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-all',
                  active
                    ? 'bg-emerald-50 text-agri-800 border border-emerald-200'
                    : 'text-slate-700 hover:bg-slate-100'
                )}
              >
                <Icon className={cn('w-4 h-4', active ? 'text-agri-700' : 'text-slate-400')} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
