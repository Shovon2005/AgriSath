'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';

export type ApiState = 'checking' | 'online' | 'degraded' | 'offline';

interface Ctx {
  state: ApiState;
  version?: string;
  recheck: () => void;
}
const ApiStatusContext = createContext<Ctx>({ state: 'checking', recheck: () => {} });

const POLL_MS = 30_000;

export function ApiStatusProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ApiState>('checking');
  const [version, setVersion] = useState<string>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const h = await api.health();
        if (cancelled) return;
        setVersion(h.version);
        setState(h.model_loaded ? 'online' : 'degraded');
      } catch {
        if (!cancelled) setState('offline');
      }
    };
    check();
    const id = setInterval(check, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [tick]);

  const recheck = useCallback(() => {
    setState('checking');
    setTick((t) => t + 1);
  }, []);
  const value = useMemo(() => ({ state, version, recheck }), [state, version, recheck]);
  return <ApiStatusContext.Provider value={value}>{children}</ApiStatusContext.Provider>;
}

export const useApiStatus = () => useContext(ApiStatusContext);
