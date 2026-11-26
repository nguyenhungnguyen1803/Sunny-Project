"use client";
import { cn } from "@/components/ui";
import { useWishlist } from "@/lib/wishlist";

/** Thin heart, SEAME style. Wishlist ids live in localStorage. */
export function WishlistButton({ productId, className }: { productId: number; className?: string }) {
  const { has, toggle } = useWishlist();
  const active = has(productId);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
      onClick={(e) => {
        e.preventDefault();
        toggle(productId);
      }}
      className={cn("inline-flex size-9 items-center justify-center transition hover:scale-105", className)}
    >
      <svg viewBox="0 0 24 24" className={cn("size-[18px]", active ? "fill-ink stroke-ink" : "fill-none stroke-ink")} strokeWidth={1.4} aria-hidden>
        <path d="M12 20.5s-7.5-4.6-9.5-9.3C1 7.7 3.2 4 6.9 4c2 0 3.4 1.1 4.1 2.3C11.7 5.1 13.1 4 15.1 4c3.7 0 5.9 3.7 4.4 7.2-2 4.7-7.5 9.3-7.5 9.3Z" />
      </svg>
    </button>
  );
}
