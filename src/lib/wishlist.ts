"use client";
import { useCallback, useSyncExternalStore } from "react";

/** Wishlist stored in localStorage (same approach as Sunny's Vue store). */
const KEY = "seame_wishlist";
const EVENT = "seame-wishlist-change";
const EMPTY: number[] = [];

let cachedRaw: string | null = null;
let cachedIds: number[] = EMPTY;

function read(): number[] {
  const raw = localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedIds;
  cachedRaw = raw;
  try {
    const parsed = JSON.parse(raw ?? "[]");
    cachedIds = Array.isArray(parsed) ? parsed.filter((n) => Number.isInteger(n)) : EMPTY;
  } catch {
    cachedIds = EMPTY;
  }
  return cachedIds;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useWishlist() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);

  const toggle = useCallback((productId: number) => {
    const current = read();
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [productId, ...current];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { ids, has: (productId: number) => ids.includes(productId), toggle };
}
