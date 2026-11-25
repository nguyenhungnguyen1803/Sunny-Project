import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/order-status";
import { Card, PageTitle, cn } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd, ORDER_STATUS_LABEL } from "@/lib/format";
import { listMyOrders, type OrderStatus } from "@/services/order";

export const metadata: Metadata = { title: "Đơn hàng của tôi" };

const TABS = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];

export default async function MyOrdersPage({ searchParams }: PageProps<"/account/orders">) {
  const me = await requirePageRole();
  const { status: raw } = await searchParams;
  const status = TABS.find((s) => s === raw);
  const orders = await listMyOrders(me.id, status);

  return (
    <>
      <PageTitle>Đơn hàng của tôi</PageTitle>
      <div className="mb-5 flex flex-wrap gap-2 text-sm">
        <Link href="/account/orders" className={cn("rounded-full border px-3 py-1", !status ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white")}>Tất cả</Link>
        {TABS.map((s) => (
          <Link key={s} href={`/account/orders?status=${s}`} className={cn("rounded-full border px-3 py-1", s === status ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white")}>
            {ORDER_STATUS_LABEL[s]}
          </Link>
        ))}
      </div>

      {!orders.length && <p className="py-10 text-center text-zinc-500">Chưa có đơn hàng nào.</p>}
      <div className="flex flex-col gap-4">
        {orders.map((o) => (
          <Card key={o.id} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span><span className="font-mono font-semibold">{o.orderNumber}</span> · {formatDateTime(o.createdAt)}</span>
              <OrderStatusBadge status={o.status} />
            </div>
            <ul className="flex flex-col gap-2">
              {o.items.slice(0, 3).map((it) => (
                <li key={it.id} className="flex items-center gap-3 text-sm">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded bg-zinc-100">
                    {it.imageUrl && <Image src={it.imageUrl} alt="" fill sizes="48px" className="object-cover" />}
                  </div>
                  <span className="flex-1">{it.productName} <span className="text-zinc-500">{[it.color, it.size].filter(Boolean).join(" / ")} × {it.quantity}</span></span>
                </li>
              ))}
              {o.items.length > 3 && <li className="text-xs text-zinc-500">+ {o.items.length - 3} sản phẩm khác</li>}
            </ul>
            <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-sm">
              <span>Tổng: <strong className="text-brand">{formatVnd(o.totalAmount)}</strong></span>
              <Link href={`/account/orders/${o.orderNumber}`} className="text-brand hover:underline">Xem chi tiết →</Link>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
