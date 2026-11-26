"use client";

/** "Added to cart" notice shown under the header (SEAME style). */
export type CartNotice = { name: string; image: string | null; color: string | null; size: string | null };

const EVENT = "seame:cart-added";

export function announceAddedToCart(notice: CartNotice) {
  window.dispatchEvent(new CustomEvent<CartNotice>(EVENT, { detail: notice }));
}

export function onAddedToCart(handler: (n: CartNotice) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<CartNotice>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
