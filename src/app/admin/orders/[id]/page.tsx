import Image from "next/image";
import { notFound } from "next/navigation";
import { OrderStatusBadge, OrderTimeline, PaymentStatusBadge } from "@/components/order-status";
import { Alert, Avatar, Card, PageTitle } from "@/components/admin-ui";
import { Icon } from "@/components/icons";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { adminGetOrder } from "@/services/order";
import { OrderStatusForm } from "./order-status-form";

export default async function AdminOrderDetail({ params }: PageProps<"/admin/orders/[id]">) {
  await requirePageRole("ADMIN", "STAFF");
  const orderId = Number((await params).id);
  const order = Number.isInteger(orderId) ? await adminGetOrder(orderId) : null;
  if (!order) notFound();
  const accountName = [order.user.lastName, order.user.firstName].filter(Boolean).join(" ") || order.user.email;

  return (
    <>
      <PageTitle
        icon="receipt"
        back={{ href: "/admin/orders", label: "Danh sách đơn" }}
        subtitle={`Đặt lúc ${formatDateTime(order.createdAt)}`}
        actions={<><OrderStatusBadge status={order.status} /><PaymentStatusBadge status={order.paymentStatus} /></>}
      >
        Đơn <span className="font-mono">{order.orderNumber}</span>
      </PageTitle>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          <Card title={`Sản phẩm (${order.items.length})`} icon="package" className="p-0 [&>div:first-child]:px-5 [&>div:first-child]:pt-5">
            <ul className="divide-y divide-line border-y border-line">
              {order.items.map((it) => (
                <li key={it.id} className="flex items-center gap-4 px-5 py-3 text-sm">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {it.imageUrl ? <Image src={it.imageUrl} alt="" fill sizes="56px" className="object-cover" /> : <Icon name="image" size={18} className="absolute inset-0 m-auto text-ink-soft" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{it.productName}</p>
                    <p className="text-xs text-ink-soft">
                      <span className="font-mono">{it.productSku}</span>
                      {(it.color || it.size) && ` · ${[it.color, it.size].filter(Boolean).join(" / ")}`}
                    </p>
                  </div>
                  <span className="whitespace-nowrap text-ink-soft tabular-nums">{formatVnd(it.price)} × {it.quantity}</span>
                  <span className="w-28 text-right font-medium tabular-nums">{formatVnd(it.totalPrice)}</span>
                </li>
              ))}
            </ul>
            <dl className="flex flex-col gap-1.5 px-5 py-4 text-sm">
              <div className="flex justify-between text-ink/80"><dt>Tạm tính</dt><dd className="tabular-nums">{formatVnd(order.subtotal)}</dd></div>
              <div className="flex justify-between text-ink/80"><dt>Phí vận chuyển</dt><dd className="tabular-nums">{formatVnd(order.shippingFee)}</dd></div>
              {order.discountAmount > 0 && <div className="flex justify-between text-brand"><dt>Giảm giá</dt><dd className="tabular-nums">-{formatVnd(order.discountAmount)}</dd></div>}
              <div className="mt-1 flex justify-between border-t border-line pt-2.5 text-base font-semibold"><dt>Tổng cộng</dt><dd className="tabular-nums">{formatVnd(order.totalAmount)}</dd></div>
            </dl>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card title="Người nhận" icon="mapPin" className="text-sm">
              <div className="space-y-2">
                <p className="flex items-center gap-2"><Icon name="user" size={15} className="text-ink-soft" /> {order.shippingName}</p>
                <p className="flex items-center gap-2"><Icon name="phone" size={15} className="text-ink-soft" /> {order.shippingPhone}</p>
                <p className="flex items-start gap-2 text-ink/80"><Icon name="home" size={15} className="mt-0.5 shrink-0 text-ink-soft" /> {order.shippingAddressText}</p>
              </div>
              {order.note && <div className="mt-3"><Alert kind="warning">Ghi chú của khách: {order.note}</Alert></div>}
            </Card>
            <Card title="Tài khoản đặt hàng" icon="user" className="text-sm">
              <div className="flex items-center gap-3">
                <Avatar name={accountName} />
                <div className="min-w-0">
                  <p className="truncate font-medium">{accountName}</p>
                  <p className="truncate text-xs text-ink-soft">{order.user.email}</p>
                </div>
              </div>
              <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-ink/80">
                <p className="flex items-center gap-2"><Icon name="money" size={15} className="text-ink-soft" /> {PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
                <p className="flex items-center gap-2"><Icon name="clock" size={15} className="text-ink-soft" /> {formatDateTime(order.createdAt)}</p>
              </div>
            </Card>
          </div>
          {order.cancelReason && <Alert>Lý do huỷ: {order.cancelReason}</Alert>}
        </div>

        <div className="flex flex-col gap-6 lg:sticky lg:top-20 lg:self-start">
          <Card title="Tiến trình" icon="truck">
            <OrderTimeline status={order.status} />
          </Card>
          <Card title="Cập nhật trạng thái" icon="edit">
            <OrderStatusForm orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} paymentMethod={order.paymentMethod} />
          </Card>
        </div>
      </div>
    </>
  );
}
