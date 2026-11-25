import Link from "next/link";
import { PageTitle, cn } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { adminListReviews } from "@/services/review";
import { ReviewRow } from "./review-row";

const FILTERS = [
  { key: "", label: "Tất cả" },
  { key: "unreplied", label: "Chưa trả lời" },
  { key: "low", label: "1–2 sao" },
  { key: "hidden", label: "Đang ẩn" },
] as const;

export default async function AdminReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  await requirePageRole("ADMIN", "STAFF");
  const { f } = await searchParams;
  const filter = FILTERS.find((x) => x.key === f)?.key ?? "";
  let rows = await adminListReviews({ unreplied: filter === "unreplied", hidden: filter === "hidden" ? true : undefined });
  if (filter === "low") rows = rows.filter((r) => r.rating <= 2);

  return (
    <>
      <PageTitle>Đánh giá</PageTitle>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        {FILTERS.map((x) => (
          <Link
            key={x.key}
            href={x.key ? `/admin/reviews?f=${x.key}` : "/admin/reviews"}
            className={cn("rounded-full border px-3 py-1", x.key === filter ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white")}
          >
            {x.label}
          </Link>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {rows.map((r) => (
          <ReviewRow
            key={r.id}
            review={{
              id: r.id,
              rating: r.rating,
              comment: r.comment,
              adminReply: r.adminReply,
              isActive: r.isActive,
              createdAt: r.createdAt,
              variant: [r.purchasedColor, r.purchasedSize].filter(Boolean).join(" / "),
              images: r.images.map((i) => i.imageUrl),
              customer: [r.user.lastName, r.user.firstName].filter(Boolean).join(" ") || r.user.email,
              product: r.product,
            }}
          />
        ))}
        {!rows.length && <p className="py-10 text-center text-zinc-500">Không có đánh giá.</p>}
      </div>
    </>
  );
}
