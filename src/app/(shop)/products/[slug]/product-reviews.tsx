import Image from "next/image";
import { formatDateTime } from "@/lib/format";
import type { listProductReviews } from "@/services/review";

export const stars = (n: number) => "★★★★★".slice(0, Math.round(n)) + "☆☆☆☆☆".slice(Math.round(n));

/** Review list in the SEAME layout (author column + body). */
export function ProductReviews({ data }: { data: Awaited<ReturnType<typeof listProductReviews>> }) {
  const { reviews, count, average } = data;
  if (count === 0) return null;
  return (
    <section id="reviews" className="mx-auto w-full max-w-[1400px] scroll-mt-28 px-5 py-10 lg:px-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <h2 className="text-[22px] tracking-[0.04em] lg:text-[26px]">Đánh giá ({count})</h2>
        <p className="text-[14px]"><span className="tracking-[0.1em]">{stars(average)}</span> {average.toFixed(1)}/5</p>
      </div>
      <ul className="divide-y divide-line">
        {reviews.map((r) => (
          <li key={r.id} className="grid gap-2 py-6 md:grid-cols-[220px_1fr] md:gap-8">
            <div className="text-[13px]">
              <p>{r.userName}</p>
              <p className="text-ink-soft">{[r.purchasedColor, r.purchasedSize && `Size ${r.purchasedSize}`].filter(Boolean).join(" · ")}</p>
              <p className="text-ink-soft">{formatDateTime(r.createdAt)}</p>
            </div>
            <div>
              <p className="tracking-[0.1em]" aria-label={`${r.rating} sao`}>{stars(r.rating)}</p>
              {r.comment && <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-ink/80">{r.comment}</p>}
              {r.images.length > 0 && (
                <div className="mt-3 flex gap-2">
                  {r.images.map((src) => (
                    <a key={src} href={src} target="_blank" rel="noreferrer" className="relative aspect-[2/3] w-20 overflow-hidden bg-muted">
                      <Image src={src} alt="Ảnh đánh giá" fill sizes="80px" className="object-cover" />
                    </a>
                  ))}
                </div>
              )}
              {r.adminReply && (
                <div className="mt-3 border-l-2 border-ink/20 pl-4 text-[13px] text-ink/75">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">Phản hồi từ shop</p>
                  <p className="mt-1 whitespace-pre-line">{r.adminReply}</p>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
