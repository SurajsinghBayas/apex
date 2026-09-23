'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * The technical / non-technical split describes the USER, never the agent.
 * - `simple`: plain language, sensible defaults, no provider/model/config jargon.
 * - `pro`: full controls — providers, model strings, system prompts, graphs, tokens.
 * Persisted so onboarding's choice sticks across the whole app.
 */
export type UserMode = 'simple' | 'pro';

const STORAGE_KEY = 'apex:user-mode:v1';

function load(): UserMode {
  if (typeof window === 'undefined') return 'simple';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === 'pro' ? 'pro' : 'simple';
  } catch {
    return 'simple';
  }
}

export function useUserMode() {
  const [mode, setModeState] = useState<UserMode>('simple');

  useEffect(() => {
    setModeState(load());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setModeState(e.newValue === 'pro' ? 'pro' : 'simple');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setMode = useCallback((m: UserMode) => {
    setModeState(m);
    try {
      window.localStorage.setItem(STORAGE_KEY, m);
    } catch {
      // private mode — non-fatal
    }
  }, []);

  return { mode, setMode, isPro: mode === 'pro', isSimple: mode === 'simple' };
}
