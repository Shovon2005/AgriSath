'use client';

import { useCallback, useState } from 'react';
import { useHotkey } from '@/hooks/useHotkey';
import { ToastProvider } from '@/components/ui';
import { ApiOfflineBanner } from './ApiOfflineBanner';
import { ApiStatusProvider } from './ApiStatusProvider';
import { CommandPalette } from './CommandPalette';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { ThemeProvider } from './ThemeProvider';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [palette, setPalette] = useState(false);
  const toggle = useCallback((e: KeyboardEvent) => (e.preventDefault(), setPalette((p) => !p)), []);
  useHotkey('k', toggle, { mod: true, allowInInput: true });

  return (
    <ThemeProvider>
      <ApiStatusProvider>
        <ToastProvider>
          <a href="#main" className="sr-only z-[70] rounded-control bg-leaf px-4 py-2 text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Skip to content
          </a>
          <Navbar onOpenPalette={() => setPalette(true)} />
          <ApiOfflineBanner />
          <main id="main" className="min-h-[70vh]">
            {children}
          </main>
          <Footer />
          <CommandPalette open={palette} onClose={() => setPalette(false)} />
        </ToastProvider>
      </ApiStatusProvider>
    </ThemeProvider>
  );
}
