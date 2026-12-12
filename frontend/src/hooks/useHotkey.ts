import { useEffect } from 'react';

interface HotkeyOptions {
  /** Require Cmd (macOS) or Ctrl (elsewhere). */
  mod?: boolean;
  shift?: boolean;
  /** Fire even while an input is focused. */
  allowInInput?: boolean;
}

export function useHotkey(key: string, handler: (e: KeyboardEvent) => void, opts: HotkeyOptions = {}) {
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== key.toLowerCase()) return;
      if (opts.mod && !(e.metaKey || e.ctrlKey)) return;
      if (!opts.mod && (e.metaKey || e.ctrlKey || e.altKey)) return;
      if (opts.shift && !e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (typing && !opts.allowInInput) return;
      handler(e);
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [key, handler, opts.mod, opts.shift, opts.allowInInput]);
}
