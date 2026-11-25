"use client";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/components/ui";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (!images.length) {
    return <div className="flex aspect-[3/4] items-center justify-center rounded-lg bg-zinc-100 text-zinc-400">Chưa có ảnh</div>;
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-zinc-100">
        <Image src={images[active]} alt={name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              className={cn("relative aspect-square overflow-hidden rounded-md border-2", i === active ? "border-brand" : "border-transparent")}
              aria-label={`Ảnh ${i + 1}`}
            >
              <Image src={src} alt="" fill sizes="100px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
