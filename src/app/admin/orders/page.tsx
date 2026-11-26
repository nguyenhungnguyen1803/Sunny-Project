import Link from "next/link";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order-status";
import { DataTable, EmptyRow, FilterTabs, IconLink, Pagination, PageTitle, SearchBox, Td, Tr } from "@/components/admin-ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { adminListOrders, type OrderStatus } from "@/services/order";

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requirePageRole("ADMIN", "STAFF");
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Number(sp.page) || 1;
  const { rows, total, pageSize, countByStatus } = await adminListOrders({ status, search: q, page });
  const all = Object.values(countByStatus).reduce((s, n) => s + (n ?? 0), 0);
  const href = (p: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ status, q: q || undefined, ...p })) if (v) u.set(k, String(v));
    const s = u.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };

  return (
    <>
      <PageTitle icon="receipt" subtitle={`${all} đơn hàng`}>Đơn hàng</PageTitle>
      <DataTable
        minWidth={900}
        toolbar={
          <>
            <FilterTabs
              items={[
                { href: href({ status: undefined, page: undefined }), label: "Tất cả", active: !status, count: all },
                ...STATUSES.map((s) => ({ href: href({ status: s, page: undefined }), label: ORDER_STATUS_LABEL[s], active: s === status, count: countByStatus[s] ?? 0 })),
              ]}
            />
            <SearchBox defaultValue={q} placeholder="Mã đơn, tên hoặc SĐT người nhận" keep={{ status }} />
          </>
        }
        columns={[
          { label: "Mã đơn" },
          { label: "Khách hàng" },
          { label: "Ngày đặt" },
          { label: "SL", align: "right" },
          { label: "Tổng tiền", align: "right" },
          { label: "Thanh toán" },
          { label: "Trạng thái" },
          { label: "", align: "right" },
        ]}
        footer={<Pagination page={page} pageSize={pageSize} total={total} href={(p) => href({ page: p })} />}
      >
        {rows.map((o) => (
          <Tr key={o.id}>
            <Td><Link href={`/admin/orders/${o.id}`} className="font-mono text-[13px] font-medium hover:text-brand">{o.orderNumber}</Link></Td>
            <Td>
              <p className="font-medium">{o.shippingName}</p>
              <p className="text-xs text-ink-soft">{o.shippingPhone}</p>
            </Td>
            <Td className="whitespace-nowrap text-ink/75">{formatDateTime(o.createdAt)}</Td>
            <Td align="right">{o.items.reduce((s, i) => s + i.quantity, 0)}</Td>
            <Td align="right" className="font-medium">{formatVnd(o.totalAmount)}</Td>
            <Td>
              <PaymentStatusBadge status={o.paymentStatus} />
              <p className="mt-1 text-xs text-ink-soft">{PAYMENT_METHOD_LABEL[o.paymentMethod]}</p>
            </Td>
            <Td><OrderStatusBadge status={o.status} /></Td>
            <Td align="right"><IconLink href={`/admin/orders/${o.id}`} icon="eye" label="Xem chi tiết" /></Td>
          </Tr>
        ))}
        {!rows.length && <EmptyRow colSpan={8} icon="receipt">{q || status ? "Không có đơn hàng phù hợp." : "Chưa có đơn hàng."}</EmptyRow>}
      </DataTable>
    </>
  );
}
