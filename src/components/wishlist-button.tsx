"use client";
import { cn } from "@/components/ui";
import { useWishlist } from "@/lib/wishlist";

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
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-105",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className={cn("size-5", active ? "fill-red-500 stroke-red-500" : "fill-none stroke-zinc-700")} strokeWidth={2}>
        <path d="M12 21s-7.5-4.6-9.5-9.3C1 8.2 3.2 4.5 6.9 4.5c2 0 3.4 1.1 4.1 2.3.7-1.2 2.1-2.3 4.1-2.3 3.7 0 5.9 3.7 4.4 7.2C19.5 16.4 12 21 12 21Z" />
      </svg>
    </button>
  );
}
