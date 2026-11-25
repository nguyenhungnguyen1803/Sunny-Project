import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusBadge, OrderTimeline, PaymentStatusBadge } from "@/components/order-status";
import { Card } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { BankTransfer } from "@/components/bank-transfer";
import { getMyOrderByNumber } from "@/services/order";
import { getReturnForOrder, openReturnDeadline, RETURN_REASONS, returnWindowHours } from "@/services/return-request";
import { reviewStatusForOrder } from "@/services/review";
import { CancelOrderButton } from "./cancel-order-button";
import { ReturnRequestSection } from "./return-request";
import { ReviewButton } from "./review-button";

export default async function MyOrderDetailPage({ params }: PageProps<"/account/orders/[orderNumber]">) {
  const me = await requirePageRole();
  const order = await getMyOrderByNumber(me.id, (await params).orderNumber);
  if (!order) notFound();
  const delivered = order.status === "DELIVERED";
  const [reviewed, existingReturn, windowHours] = await Promise.all([
    delivered ? reviewStatusForOrder(me.id, order.id) : new Map<number, number>(),
    getReturnForOrder(me.id, order.id),
    returnWindowHours(),
  ]);
  const seenProducts = new Set<number>();

  return (
    <div className="flex flex-col gap-5">
      <Link href="/account/orders" className="text-sm text-zinc-500 hover:text-brand">← Đơn hàng của tôi</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Đơn <span className="font-mono">{order.orderNumber}</span></h1>
        <div className="flex gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <Card><OrderTimeline status={order.status} /></Card>

      {order.status === "CANCELLED" && order.cancelReason && (
        <Card className="text-sm text-zinc-700">Lý do huỷ: {order.cancelReason}</Card>
      )}

      {order.paymentMethod === "INTERNET_BANKING" && order.paymentStatus === "PENDING" && order.status !== "CANCELLED" && (
        <BankTransfer orderNumber={order.orderNumber} amount={order.totalAmount} />
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="text-sm">
          <h2 className="mb-2 font-semibold">Giao hàng</h2>
          <p>{order.shippingName} · {order.shippingPhone}</p>
          <p className="text-zinc-600">{order.shippingAddressText}</p>
          {order.note && <p className="mt-2 text-zinc-600">Ghi chú: {order.note}</p>}
        </Card>
        <Card className="text-sm">
          <h2 className="mb-2 font-semibold">Thanh toán</h2>
          <p>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
          <p className="text-zinc-600">Đặt lúc {formatDateTime(order.createdAt)}</p>
        </Card>
      </div>

      <Card>
        <ul className="divide-y divide-zinc-100">
          {order.items.map((it) => {
            // One review per product per order, even if several variants were bought.
            const canReview = delivered && it.productId != null && !seenProducts.has(it.productId);
            if (it.productId != null) seenProducts.add(it.productId);
            return (
              <li key={it.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <div className="relative size-14 shrink-0 overflow-hidden rounded bg-zinc-100">
                  {it.imageUrl && <Image src={it.imageUrl} alt="" fill sizes="56px" className="object-cover" />}
                </div>
                <div className="flex-1">
                  {it.slug ? <Link href={`/products/${it.slug}`} className="hover:text-brand">{it.productName}</Link> : it.productName}
                  <p className="text-xs text-zinc-500">{[it.color, it.size].filter(Boolean).join(" / ")} × {it.quantity}</p>
                </div>
                <span>{formatVnd(it.totalPrice)}</span>
                {canReview && (
                  <div className="basis-full text-right">
                    <ReviewButton orderId={order.id} productId={it.productId!} userId={me.id} reviewed={reviewed.get(it.productId!) ?? null} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <dl className="mt-3 flex flex-col gap-1 border-t border-zinc-200 pt-3 text-sm">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{formatVnd(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Phí vận chuyển</dt><dd>{formatVnd(order.shippingFee)}</dd></div>
          {order.discountAmount > 0 && <div className="flex justify-between"><dt>Giảm giá</dt><dd>-{formatVnd(order.discountAmount)}</dd></div>}
          <div className="flex justify-between text-base font-semibold"><dt>Tổng</dt><dd className="text-brand">{formatVnd(order.totalAmount)}</dd></div>
        </dl>
      </Card>

      {order.status === "PENDING" && <CancelOrderButton orderId={order.id} />}

      {(delivered || existingReturn) && (
        <ReturnRequestSection
          orderId={order.id}
          userId={me.id}
          reasons={RETURN_REASONS}
          deadline={openReturnDeadline(order, windowHours)}
          existing={existingReturn}
        />
      )}
    </div>
  );
}
