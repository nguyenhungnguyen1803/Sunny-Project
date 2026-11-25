import Link from "next/link";
import { OrderStatusBadge } from "@/components/order-status";
import { Card, PageTitle } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd } from "@/lib/format";
import { adminDashboardStats } from "@/services/order";

export default async function AdminDashboard() {
  await requirePageRole("ADMIN", "STAFF");
  const s = await adminDashboardStats();

  const tiles = [
    { label: "Doanh thu (đơn đã giao)", value: formatVnd(s.revenue) },
    { label: "Tổng đơn hàng", value: s.orders.toLocaleString("vi-VN") },
    { label: "Đơn hôm nay", value: s.todayOrders.toLocaleString("vi-VN") },
    { label: "Chờ xác nhận", value: s.pending.toLocaleString("vi-VN"), href: "/admin/orders?status=PENDING" },
    { label: "Sắp hết hàng", value: s.lowStock.toLocaleString("vi-VN"), href: "/admin/products" },
  ];

  return (
    <>
      <PageTitle>Tổng quan</PageTitle>
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {tiles.map((t) => {
          const body = (
            <Card className="h-full">
              <p className="text-xs text-zinc-500">{t.label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{t.value}</p>
            </Card>
          );
          return t.href ? <Link key={t.label} href={t.href} className="hover:opacity-80">{body}</Link> : <div key={t.label}>{body}</div>;
        })}
      </div>
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Đơn hàng mới nhất</h2>
          <Link href="/admin/orders" className="text-sm text-brand hover:underline">Xem tất cả</Link>
        </div>
        <table className="w-full text-sm">
          <tbody className="divide-y divide-zinc-100">
            {s.recent.map((o) => (
              <tr key={o.id}>
                <td className="py-2"><Link href={`/admin/orders/${o.id}`} className="font-mono hover:text-brand">{o.orderNumber}</Link></td>
                <td className="py-2">{o.shippingName}</td>
                <td className="py-2 text-zinc-500">{formatDateTime(o.createdAt)}</td>
                <td className="py-2 text-right tabular-nums">{formatVnd(o.totalAmount)}</td>
                <td className="py-2 text-right"><OrderStatusBadge status={o.status} /></td>
              </tr>
            ))}
            {!s.recent.length && <tr><td className="py-6 text-center text-zinc-500">Chưa có đơn hàng.</td></tr>}
          </tbody>
        </table>
      </Card>
    </>
  );
}
