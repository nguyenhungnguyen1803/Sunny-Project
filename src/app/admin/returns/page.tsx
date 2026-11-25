import Link from "next/link";
import { PageTitle, cn } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { adminListReturns, adminReturnDetails } from "@/services/return-request";
import { ReturnRow } from "./return-row";

const TABS = [
  { key: "PENDING", label: "Chờ duyệt" },
  { key: "APPROVED", label: "Đã duyệt" },
  { key: "COMPLETED", label: "Đã hoàn tiền" },
  { key: "REJECTED", label: "Từ chối" },
] as const;

export default async function AdminReturnsPage({ searchParams }: PageProps<"/admin/returns">) {
  await requirePageRole("ADMIN", "STAFF");
  const { status: raw } = await searchParams;
  const status = TABS.find((t) => t.key === raw)?.key;
  const rows = await adminListReturns(status);
  const orders = await adminReturnDetails(rows.map((r) => r.orderId));

  // Evidence photos live in the private `returns` bucket: sign them with the
  // staff member's own session (Storage RLS allows staff to read them).
  const paths = rows.flatMap((r) => r.imageUrls);
  const signed = new Map<string, string>();
  if (paths.length) {
    const supabase = await createClient();
    const { data } = await supabase.storage.from("returns").createSignedUrls(paths, 3600);
    for (const s of data ?? []) if (s.path && s.signedUrl) signed.set(s.path, s.signedUrl);
  }

  return (
    <>
      <PageTitle>Yêu cầu trả hàng</PageTitle>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/returns" className={cn("rounded-full border px-3 py-1", !status ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white")}>Tất cả</Link>
        {TABS.map((t) => (
          <Link key={t.key} href={`/admin/returns?status=${t.key}`} className={cn("rounded-full border px-3 py-1", t.key === status ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white")}>
            {t.label}
          </Link>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {rows.map((r) => {
          const o = orders.find((x) => x.id === r.orderId);
          return (
            <ReturnRow
              key={r.id}
              request={{
                id: r.id,
                status: r.status,
                reason: r.reason === "Khác" && r.customReason ? r.customReason : r.reason,
                adminNote: r.adminNote,
                createdAt: r.createdAt,
                reviewedAt: r.reviewedAt,
                images: r.imageUrls.map((p) => signed.get(p)).filter((u): u is string => !!u),
              }}
              order={o ? { id: o.id, orderNumber: o.orderNumber, totalAmount: o.totalAmount, paymentMethod: o.paymentMethod, customer: `${o.shippingName} · ${o.shippingPhone}`, items: o.items } : null}
            />
          );
        })}
        {!rows.length && <p className="py-10 text-center text-zinc-500">Không có yêu cầu nào.</p>}
      </div>
    </>
  );
}
