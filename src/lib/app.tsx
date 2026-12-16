import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { useStored } from './storage';

export interface Toast {
  id: number;
  text: string;
  tone: 'ok' | 'info' | 'warn';
}

interface AppState {
  wishlist: string[];
  isWished: (slug: string) => boolean;
  toggleWish: (slug: string) => boolean; // returns new state
  clearWishlist: () => void;
  recent: string[];
  pushRecent: (slug: string) => void;
  toasts: Toast[];
  notify: (text: string, tone?: Toast['tone']) => void;
  dismiss: (id: number) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useStored<string[]>('wishlist', []);
  const [recent, setRecent] = useStored<string[]>('recent', []);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const seq = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const notify = useCallback(
    (text: string, tone: Toast['tone'] = 'ok') => {
      const id = seq.current++;
      setToasts((t) => [...t.slice(-2), { id, text, tone }]);
      window.setTimeout(() => dismiss(id), 3400);
    },
    [dismiss],
  );

  const toggleWish = useCallback(
    (slug: string) => {
      const added = !wishlist.includes(slug);
      setWishlist((prev) => (added ? [slug, ...prev.filter((s) => s !== slug)] : prev.filter((s) => s !== slug)));
      return added;
    },
    [setWishlist, wishlist],
  );

  const pushRecent = useCallback(
    (slug: string) => setRecent((prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, 8)),
    [setRecent],
  );

  const value = useMemo<AppState>(
    () => ({
      wishlist,
      isWished: (s) => wishlist.includes(s),
      toggleWish,
      clearWishlist: () => setWishlist([]),
      recent,
      pushRecent,
      toasts,
      notify,
      dismiss,
      searchOpen,
      setSearchOpen,
    }),
    [wishlist, toggleWish, setWishlist, recent, pushRecent, toasts, notify, dismiss, searchOpen],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}
