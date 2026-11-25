import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/order-status";
import { Card } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { adminGetOrder } from "@/services/order";
import { OrderStatusForm } from "./order-status-form";

export default async function AdminOrderDetail({ params }: PageProps<"/admin/orders/[id]">) {
  await requirePageRole("ADMIN", "STAFF");
  const orderId = Number((await params).id);
  const order = Number.isInteger(orderId) ? await adminGetOrder(orderId) : null;
  if (!order) notFound();

  return (
    <div className="flex flex-col gap-5">
      <Link href="/admin/orders" className="text-sm text-zinc-500 hover:text-brand">← Danh sách đơn</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Đơn <span className="font-mono">{order.orderNumber}</span></h1>
        <div className="flex gap-2"><OrderStatusBadge status={order.status} /><PaymentStatusBadge status={order.paymentStatus} /></div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          <Card>
            <ul className="divide-y divide-zinc-100">
              {order.items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 py-3 text-sm">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded bg-zinc-100">
                    {it.imageUrl && <Image src={it.imageUrl} alt="" fill sizes="56px" className="object-cover" />}
                  </div>
                  <div className="flex-1">
                    <p>{it.productName}</p>
                    <p className="text-xs text-zinc-500">SKU {it.productSku} · {[it.color, it.size].filter(Boolean).join(" / ")}</p>
                  </div>
                  <span className="tabular-nums">{formatVnd(it.price)} × {it.quantity}</span>
                  <span className="w-28 text-right font-medium tabular-nums">{formatVnd(it.totalPrice)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 flex flex-col gap-1 border-t border-zinc-200 pt-3 text-sm">
              <div className="flex justify-between"><dt>Tạm tính</dt><dd>{formatVnd(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Phí vận chuyển</dt><dd>{formatVnd(order.shippingFee)}</dd></div>
              {order.discountAmount > 0 && <div className="flex justify-between"><dt>Giảm giá</dt><dd>-{formatVnd(order.discountAmount)}</dd></div>}
              <div className="flex justify-between text-base font-semibold"><dt>Tổng</dt><dd>{formatVnd(order.totalAmount)}</dd></div>
            </dl>
          </Card>
          <div className="grid gap-5 md:grid-cols-2">
            <Card className="text-sm">
              <h2 className="mb-2 font-semibold">Người nhận</h2>
              <p>{order.shippingName} · {order.shippingPhone}</p>
              <p className="text-zinc-600">{order.shippingAddressText}</p>
              {order.note && <p className="mt-2 rounded bg-amber-50 p-2 text-amber-900">Ghi chú: {order.note}</p>}
            </Card>
            <Card className="text-sm">
              <h2 className="mb-2 font-semibold">Tài khoản đặt</h2>
              <p>{[order.user.lastName, order.user.firstName].filter(Boolean).join(" ") || "—"}</p>
              <p className="text-zinc-600">{order.user.email}</p>
              <p className="mt-2 text-zinc-600">Đặt lúc {formatDateTime(order.createdAt)}</p>
              <p className="text-zinc-600">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
            </Card>
          </div>
          {order.cancelReason && <Card className="text-sm">Lý do huỷ: {order.cancelReason}</Card>}
        </div>

        <Card className="h-fit">
          <h2 className="mb-3 font-semibold">Cập nhật trạng thái</h2>
          <OrderStatusForm
            orderId={order.id}
            status={order.status}
            paymentStatus={order.paymentStatus}
            paymentMethod={order.paymentMethod}
          />
        </Card>
      </div>
    </div>
  );
}
