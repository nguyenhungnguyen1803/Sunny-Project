import Link from "next/link";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order-status";
import { Button, Card, Input, PageTitle, cn } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd, ORDER_STATUS_LABEL } from "@/lib/format";
import { adminListOrders, type OrderStatus } from "@/services/order";

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requirePageRole("ADMIN", "STAFF");
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Number(sp.page) || 1;
  const { rows, total, pageSize, countByStatus } = await adminListOrders({ status, search: q, page });
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ status, q: q || undefined, ...p })) if (v) u.set(k, String(v));
    return `/admin/orders?${u}`;
  };

  return (
    <>
      <PageTitle>Đơn hàng</PageTitle>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <Link href={href({ status: undefined, page: undefined })} className={cn("rounded-full border px-3 py-1", !status ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white")}>
          Tất cả
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={href({ status: s, page: undefined })} className={cn("rounded-full border px-3 py-1", s === status ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white")}>
            {ORDER_STATUS_LABEL[s]} ({countByStatus[s] ?? 0})
          </Link>
        ))}
      </div>
      <form className="mb-4 flex max-w-md gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <Input name="q" defaultValue={q} placeholder="Mã đơn, tên hoặc SĐT người nhận" />
        <Button type="submit" variant="secondary">Tìm</Button>
      </form>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Mã đơn</th>
              <th className="px-4 py-3">Khách hàng</th>
              <th className="px-4 py-3">Ngày đặt</th>
              <th className="px-4 py-3 text-right">SL</th>
              <th className="px-4 py-3 text-right">Tổng tiền</th>
              <th className="px-4 py-3">Thanh toán</th>
              <th className="px-4 py-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-zinc-50">
                <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono text-brand hover:underline">{o.orderNumber}</Link></td>
                <td className="px-4 py-3">{o.shippingName}<br /><span className="text-xs text-zinc-500">{o.shippingPhone}</span></td>
                <td className="px-4 py-3 text-zinc-600">{formatDateTime(o.createdAt)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatVnd(o.totalAmount)}</td>
                <td className="px-4 py-3"><PaymentStatusBadge status={o.paymentStatus} /><br /><span className="text-xs text-zinc-500">{o.paymentMethod}</span></td>
                <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-zinc-500">Không có đơn hàng.</td></tr>}
          </tbody>
        </table>
      </Card>
      {pages > 1 && (
        <div className="mt-4 flex justify-center gap-2 text-sm">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={href({ page: p })} className={cn("rounded px-3 py-1", p === page ? "bg-brand text-white" : "bg-white hover:bg-zinc-100")}>{p}</Link>
          ))}
        </div>
      )}
    </>
  );
}
