import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { OrderStatusBadge } from "@/components/order-status";
import { cn } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd, ORDER_STATUS_LABEL } from "@/lib/format";
import { listMyOrders, type OrderStatus } from "@/services/order";
import { AccountHeader, ButtonLink, EmptyState, panelCls } from "../parts";

export const metadata: Metadata = { title: "Đơn hàng của tôi" };

const TABS = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];
const STATUS_ICON: Record<OrderStatus, IconName> = {
  PENDING: "clock",
  PROCESSING: "package",
  SHIPPING: "truck",
  DELIVERED: "check",
  CANCELLED: "trash",
  RETURNED: "arrowLeftRight",
};

export default async function MyOrdersPage({ searchParams }: PageProps<"/account/orders">) {
  const me = await requirePageRole();
  const { status: raw } = await searchParams;
  const status = TABS.find((s) => s === raw);
  const all = await listMyOrders(me.id);
  const orders = status ? all.filter((o) => o.status === status) : all;
  const countOf = (s: OrderStatus) => all.filter((o) => o.status === s).length;

  const chip = (on: boolean) =>
    cn(
      "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-[13px] tracking-[0.03em] transition",
      on ? "border-brand bg-brand text-white" : "border-line bg-white/60 text-ink/75 hover:border-brand hover:text-brand",
    );
  const count = (n: number, on: boolean) => (
    <span className={cn("min-w-5 rounded-full px-1.5 text-center text-[11px]", on ? "bg-white/20" : "bg-muted")}>{n}</span>
  );

  return (
    <>
      <AccountHeader
        icon="package"
        title="Đơn hàng của tôi"
        desc={`${all.length} đơn hàng`}
        action={<ButtonLink href="/products" icon="bag" variant="secondary">Mua sắm tiếp</ButtonLink>}
      />

      <div className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
        <Link href="/account/orders" className={chip(!status)}>
          <Icon name="receipt" size={16} /> Tất cả {count(all.length, !status)}
        </Link>
        {TABS.map((s) => (
          <Link key={s} href={`/account/orders?status=${s}`} className={chip(s === status)}>
            <Icon name={STATUS_ICON[s]} size={16} /> {ORDER_STATUS_LABEL[s]} {count(countOf(s), s === status)}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon="package"
          title={status ? `Không có đơn "${ORDER_STATUS_LABEL[status]}"` : "Bạn chưa có đơn hàng nào"}
          text="Khám phá các mẫu mới nhất của SEAME và đặt đơn đầu tiên nhé."
          action={<ButtonLink href="/products" icon="bag">Mua sắm ngay</ButtonLink>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((o) => (
            <article key={o.id} className={panelCls}>
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-muted/30 px-5 py-3 text-[13px]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="flex items-center gap-1.5 tracking-[0.06em]"><Icon name="receipt" size={16} className="text-brand" />{o.orderNumber}</span>
                  <span className="flex items-center gap-1.5 text-ink-soft"><Icon name="clock" size={14} />{formatDateTime(o.createdAt)}</span>
                </div>
                <OrderStatusBadge status={o.status} />
              </header>
              <ul className="flex flex-col gap-3 px-5 py-4">
                {o.items.slice(0, 3).map((it) => (
                  <li key={it.id} className="flex items-center gap-4 text-[14px]">
                    <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-muted">
                      {it.imageUrl && <Image src={it.imageUrl} alt="" fill sizes="48px" className="object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate">{it.productName}</p>
                      <p className="text-[12px] text-ink-soft">{[it.color, it.size].filter(Boolean).join(" / ") || "Mặc định"} · x{it.quantity}</p>
                    </div>
                  </li>
                ))}
                {o.items.length > 3 && <li className="text-[12px] text-ink-soft">+ {o.items.length - 3} sản phẩm khác</li>}
              </ul>
              <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
                <p className="text-[13px] text-ink/75">
                  Tổng tiền: <span className="text-[16px] text-ink">{formatVnd(o.totalAmount)}</span>
                </p>
                <div className="flex gap-2">
                  {o.status === "DELIVERED" && (
                    <ButtonLink href={`/account/orders/${o.orderNumber}`} icon="star" variant="secondary" className="h-10">Đánh giá</ButtonLink>
                  )}
                  <ButtonLink href={`/account/orders/${o.orderNumber}`} icon="chevronRight" className="h-10 flex-row-reverse">Xem chi tiết</ButtonLink>
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
