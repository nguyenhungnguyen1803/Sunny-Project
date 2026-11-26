import type { Metadata } from "next";
import { OrderStatusBadge, OrderTimeline, PaymentStatusBadge } from "@/components/order-status";
import { Button, Card, Input } from "@/components/ui";
import { formatDateTime, formatVnd } from "@/lib/format";
import { trackOrder } from "@/services/order";

export const metadata: Metadata = { title: "Tra cứu đơn hàng" };

/** Public order tracking, no login (Sunny: OrderTrackingPage + PublicController). */
export default async function TrackPage({ searchParams }: PageProps<"/track">) {
  const { code } = await searchParams;
  const orderNumber = typeof code === "string" ? code.trim() : "";
  const order = orderNumber ? await trackOrder(orderNumber) : null;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-5 py-12 lg:py-16">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">Hỗ trợ</p>
        <h1 className="mt-2 text-[28px] tracking-[0.04em] lg:text-[34px]">Tra cứu đơn hàng</h1>
        <p className="mt-3 text-[14px] text-ink/75">Nhập mã đơn (trong email hoặc tin nhắn xác nhận) để xem tình trạng giao hàng.</p>
      </div>
      <form className="flex gap-2">
        <Input name="code" defaultValue={orderNumber} placeholder="Nhập mã đơn, ví dụ SEA-1732…" required />
        <Button type="submit">Tra cứu</Button>
      </form>

      {orderNumber && !order && <p className="text-ink/75">Không tìm thấy đơn hàng với mã này.</p>}

      {order && (
        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="tracking-[0.08em]">{order.orderNumber}</span>
            <div className="flex gap-2">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          </div>
          <OrderTimeline status={order.status} />
          <div className="text-sm text-ink/75">
            <p>Đặt lúc: {formatDateTime(order.createdAt)} · Cập nhật: {formatDateTime(order.updatedAt)}</p>
            <p>Người nhận: {order.shippingName} · {order.shippingPhone}</p>
          </div>
          <ul className="divide-y divide-line text-sm">
            {order.items.map((it, i) => (
              <li key={i} className="flex justify-between py-2">
                <span>{it.productName} {(it.color || it.size) && <span className="text-ink-soft">({[it.color, it.size].filter(Boolean).join(" / ")})</span>}</span>
                <span>× {it.quantity}</span>
              </li>
            ))}
          </ul>
          <p className="text-right tracking-[0.04em]">Tổng: {formatVnd(order.totalAmount)}</p>
        </Card>
      )}
    </div>
  );
}
