"use client";
import Link from "next/link";
import { useRef } from "react";
import type { ProductCard as Card } from "@/services/catalog";
import { ProductCard } from "./product-card";

/** Horizontal product row: swipe on phones, arrow buttons on desktop. */
export function ProductRow({ title, products, viewAll, priority }: { title: string; products: Card[]; viewAll?: string; priority?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  if (products.length === 0) return null;

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };
  const arrow = "hidden h-9 w-9 items-center justify-center border border-line transition hover:border-ink sm:flex";

  return (
    <section className="mx-auto w-full max-w-[1400px] px-5 py-10 lg:px-12 lg:py-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-[22px] font-normal tracking-[0.04em] lg:text-[26px]">{title}</h2>
        <div className="flex items-center gap-2">
          {viewAll && (
            <Link href={viewAll} className="mr-2 text-[13px] tracking-[0.06em] underline underline-offset-4">
              Xem tất cả
            </Link>
          )}
          {products.length > 4 && (
            <>
              <button type="button" aria-label="Trước" className={arrow} onClick={() => scroll(-1)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M15 5 8 12l7 7" /></svg>
              </button>
              <button type="button" aria-label="Sau" className={arrow} onClick={() => scroll(1)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="m9 5 7 7-7 7" /></svg>
              </button>
            </>
          )}
        </div>
      </div>
      <div ref={track} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 sm:mx-0 sm:gap-5 sm:scroll-px-0 sm:px-0">
        {products.map((p, i) => (
          <div key={p.id} className="w-[calc((100%-0.75rem)/2.15)] shrink-0 snap-start sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]">
            <ProductCard product={p} priority={priority && i < 4} />
          </div>
        ))}
      </div>
    </section>
  );
}
