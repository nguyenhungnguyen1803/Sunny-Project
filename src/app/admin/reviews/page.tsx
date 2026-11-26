import { DataTable, EmptyRow, FilterTabs, PageTitle } from "@/components/admin-ui";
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
  const avg = rows.length ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 0;

  return (
    <>
      <PageTitle icon="star" subtitle="Phản hồi khách hàng và ẩn các đánh giá không phù hợp">Đánh giá</PageTitle>
      <DataTable
        minWidth={1000}
        toolbar={
          <>
            <FilterTabs items={FILTERS.map((x) => ({ href: x.key ? `/admin/reviews?f=${x.key}` : "/admin/reviews", label: x.label, active: x.key === filter }))} />
            {rows.length > 0 && (
              <span className="text-sm text-ink-soft">
                {rows.length} đánh giá · trung bình <span className="font-medium text-amber-500">★ {avg.toFixed(1)}</span>
              </span>
            )}
          </>
        }
        columns={[
          { label: "Sản phẩm" },
          { label: "Khách hàng" },
          { label: "Đánh giá" },
          { label: "Nội dung" },
          { label: "Ngày" },
          { label: "Trạng thái" },
          { label: "", align: "right" },
        ]}
      >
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
        {!rows.length && <EmptyRow colSpan={7} icon="star">Không có đánh giá nào.</EmptyRow>}
      </DataTable>
    </>
  );
}
