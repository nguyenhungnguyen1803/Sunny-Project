"use client";
import { useState } from "react";
import { ProductImage } from "@/components/product-image";

/** Large photo + thumbnails on desktop; swipe with dots on phones (SEAME_shop). */
export function ProductGallery({ images, name, tone }: { images: string[]; name: string; tone?: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [""];

  return (
    <div>
      <div
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory overflow-x-auto md:hidden"
        onScroll={(e) => {
          const el = e.currentTarget;
          setActive(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {list.map((src, i) => (
          <div key={i} className="w-full shrink-0 snap-start">
            <ProductImage src={src || null} alt={name} tone={tone} priority={i === 0} sizes="100vw" />
          </div>
        ))}
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex justify-center gap-2 md:hidden" aria-hidden>
          {list.map((_, i) => (
            <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === active ? "bg-ink" : "bg-ink/20"}`} />
          ))}
        </div>
      )}

      <div className="hidden md:block">
        <ProductImage key={active} src={list[active] || null} alt={name} tone={tone} priority sizes="55vw" />
        {list.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-3">
            {list.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ảnh ${i + 1}`}
                className={`transition ${i === active ? "outline outline-1 outline-offset-2 outline-ink" : "opacity-70 hover:opacity-100"}`}
              >
                <ProductImage src={src || null} alt="" sizes="10vw" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
