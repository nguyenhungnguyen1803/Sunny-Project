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
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Tra cứu đơn hàng</h1>
      <form className="flex gap-2">
        <Input name="code" defaultValue={orderNumber} placeholder="Nhập mã đơn, ví dụ SEA-1732…" required />
        <Button type="submit">Tra cứu</Button>
      </form>

      {orderNumber && !order && <p className="text-zinc-600">Không tìm thấy đơn hàng với mã này.</p>}

      {order && (
        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold">{order.orderNumber}</span>
            <div className="flex gap-2">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          </div>
          <OrderTimeline status={order.status} />
          <div className="text-sm text-zinc-600">
            <p>Đặt lúc: {formatDateTime(order.createdAt)} · Cập nhật: {formatDateTime(order.updatedAt)}</p>
            <p>Người nhận: {order.shippingName} · {order.shippingPhone}</p>
          </div>
          <ul className="divide-y divide-zinc-100 text-sm">
            {order.items.map((it, i) => (
              <li key={i} className="flex justify-between py-2">
                <span>{it.productName} {(it.color || it.size) && <span className="text-zinc-500">({[it.color, it.size].filter(Boolean).join(" / ")})</span>}</span>
                <span>× {it.quantity}</span>
              </li>
            ))}
          </ul>
          <p className="text-right font-semibold">Tổng: {formatVnd(order.totalAmount)}</p>
        </Card>
      )}
    </div>
  );
}
