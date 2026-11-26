import { DataTable, EmptyRow, FilterTabs, PageTitle } from "@/components/admin-ui";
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
      <PageTitle icon="arrowLeftRight" subtitle="Duyệt yêu cầu trả hàng và xác nhận hoàn tiền">Đổi trả</PageTitle>
      <DataTable
        minWidth={900}
        toolbar={
          <FilterTabs
            items={[
              { href: "/admin/returns", label: "Tất cả", active: !status },
              ...TABS.map((t) => ({ href: `/admin/returns?status=${t.key}`, label: t.label, active: t.key === status })),
            ]}
          />
        }
        columns={[{ label: "Đơn hàng" }, { label: "Khách hàng" }, { label: "Lý do" }, { label: "Ngày gửi" }, { label: "Trạng thái" }, { label: "", align: "right" }]}
      >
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
        {!rows.length && <EmptyRow colSpan={6} icon="arrowLeftRight">Không có yêu cầu nào.</EmptyRow>}
      </DataTable>
    </>
  );
}
