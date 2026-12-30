import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/** Saved products, kept in this browser (product IDs only). */
const STORAGE_KEY = "wishlist";
export const WISHLIST_LIMIT = 50;

type Wishlist = { ids: string[]; ready: boolean; toggle: (id: string) => void };
const WishlistContext = createContext<Wishlist>({ ids: [], ready: false, toggle: () => {} });

function read(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  // Empty on the server and the first render, so both match.
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIds(read());
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setIds(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(
    () => ({
      ids,
      ready,
      toggle(id: string) {
        const next = ids.includes(id)
          ? ids.filter((saved) => saved !== id)
          : [id, ...ids].slice(0, WISHLIST_LIMIT);
        setIds(next);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Storage is blocked or full: the list still works for this visit.
        }
      },
    }),
    [ids, ready],
  );
  return <WishlistContext value={value}>{children}</WishlistContext>;
}

export const useWishlist = () => useContext(WishlistContext);
