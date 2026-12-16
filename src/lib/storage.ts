import { useCallback, useEffect, useState } from 'react';

const PREFIX = 'laffefni:';

export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStore<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('laffefni-store', { detail: key }));
  } catch {
    /* storage unavailable: keep working in memory */
  }
}

/** localStorage-backed state, synced across components and tabs. */
export function useStored<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => readStore(key, fallback));

  useEffect(() => {
    const sync = (e: Event) => {
      const k = e instanceof StorageEvent ? e.key?.replace(PREFIX, '') : (e as CustomEvent).detail;
      if (k === key) setValue(readStore(key, fallback));
    };
    window.addEventListener('storage', sync);
    window.addEventListener('laffefni-store', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('laffefni-store', sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
        writeStore(key, next);
        return next;
      });
    },
    [key],
  );

  return [value, set];
}
