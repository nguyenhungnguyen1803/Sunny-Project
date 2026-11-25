import Image from "next/image";
import { Stars } from "@/components/stars";
import { formatDateTime } from "@/lib/format";
import { listProductReviews } from "@/services/review";

export async function ProductReviews({ productId }: { productId: number }) {
  const { reviews, count, average, distribution } = await listProductReviews(productId);

  return (
    <section id="reviews">
      <h2 className="mb-4 text-xl font-semibold">Đánh giá ({count})</h2>
      {count === 0 ? (
        <p className="text-sm text-zinc-500">Chưa có đánh giá. Đánh giá sẽ mở sau khi bạn nhận được hàng.</p>
      ) : (
        <div className="grid gap-8 md:grid-cols-[220px_1fr]">
          <div className="flex flex-col gap-2">
            <p className="text-4xl font-bold">{average.toFixed(1)}<span className="text-base font-normal text-zinc-500">/5</span></p>
            <Stars value={average} className="text-xl" />
            <ul className="mt-2 flex flex-col gap-1 text-xs text-zinc-600">
              {[5, 4, 3, 2, 1].map((star) => {
                const n = distribution[star] ?? 0;
                return (
                  <li key={star} className="flex items-center gap-2">
                    <span className="w-6">{star}★</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200">
                      <span className="block h-full bg-amber-400" style={{ width: `${(n / count) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right tabular-nums">{n}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <ul className="flex flex-col divide-y divide-zinc-200">
            {reviews.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 py-4 first:pt-0">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium">{r.userName}</span>
                  <Stars value={r.rating} />
                  <span className="text-xs text-zinc-500">{formatDateTime(r.createdAt)}</span>
                </div>
                {(r.purchasedColor || r.purchasedSize) && (
                  <p className="text-xs text-zinc-500">Phân loại: {[r.purchasedColor, r.purchasedSize].filter(Boolean).join(" / ")}</p>
                )}
                {r.comment && <p className="whitespace-pre-line text-sm text-zinc-800">{r.comment}</p>}
                {r.images.length > 0 && (
                  <div className="flex gap-2">
                    {r.images.map((src) => (
                      <a key={src} href={src} target="_blank" rel="noreferrer" className="relative size-20 overflow-hidden rounded-md bg-zinc-100">
                        <Image src={src} alt="Ảnh đánh giá" fill sizes="80px" className="object-cover" />
                      </a>
                    ))}
                  </div>
                )}
                {r.adminReply && (
                  <p className="rounded-md bg-zinc-100 p-3 text-sm"><span className="font-medium">Phản hồi của shop:</span> {r.adminReply}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
