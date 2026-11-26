import Image from "next/image";
import { colorHex } from "@/lib/colors";

/**
 * Portrait 2:3 product photo, square corners. With `hoverSrc` the second photo
 * fades in on hover of the surrounding `.group`. No photo: muted block tinted
 * with the product colour + the product name.
 */
export function ProductImage({
  src,
  hoverSrc,
  alt,
  priority,
  tone,
  sizes = "(min-width: 1024px) 25vw, 50vw",
}: {
  src?: string | null;
  hoverSrc?: string | null;
  alt: string;
  priority?: boolean;
  tone?: string;
  sizes?: string;
}) {
  const hex = tone ? colorHex(tone) : null;
  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
      {src ? (
        <>
          <Image
            src={src}
            alt={alt}
            fill
            loading={priority ? "eager" : undefined}
            fetchPriority={priority ? "high" : undefined}
            sizes={sizes}
            className={`object-cover transition duration-700 ease-out group-hover:scale-[1.03] ${hoverSrc ? "group-hover:opacity-0" : ""}`}
          />
          {hoverSrc && (
            <Image
              src={hoverSrc}
              alt=""
              fill
              sizes={sizes}
              className="object-cover opacity-0 transition duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}
        </>
      ) : (
        <div
          className="flex h-full items-center justify-center p-4 text-center transition duration-700 group-hover:scale-[1.03]"
          style={{ background: hex ? `linear-gradient(180deg, var(--muted) 0%, ${hex}40 100%)` : "var(--muted)" }}
        >
          <span className="text-[11px] uppercase tracking-[0.2em] text-ink/40">{alt}</span>
        </div>
      )}
    </div>
  );
}
