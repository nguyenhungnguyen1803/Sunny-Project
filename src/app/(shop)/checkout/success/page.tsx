import Link from "next/link";
import { notFound } from "next/navigation";
import { BankTransfer } from "@/components/bank-transfer";
import { Card } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatVnd, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { getMyOrderByNumber } from "@/services/order";

export default async function OrderSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  const me = await requirePageRole();
  const { order: orderNumber } = await searchParams;
  if (typeof orderNumber !== "string") notFound();
  const order = await getMyOrderByNumber(me.id, orderNumber);
  if (!order) notFound();

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-6 py-10 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">✓</div>
      <div>
        <h1 className="text-2xl font-semibold">Đặt hàng thành công!</h1>
        <p className="mt-2 text-zinc-600">
          Mã đơn hàng: <span className="font-mono font-semibold">{order.orderNumber}</span>
        </p>
      </div>
      <Card className="w-full text-left text-sm">
        <p><span className="text-zinc-500">Tổng tiền:</span> <strong>{formatVnd(order.totalAmount)}</strong></p>
        <p><span className="text-zinc-500">Thanh toán:</span> {PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
        <p><span className="text-zinc-500">Giao tới:</span> {order.shippingName} · {order.shippingPhone}<br />{order.shippingAddressText}</p>
        {order.discountAmount > 0 && <p><span className="text-zinc-500">Đã giảm:</span> {formatVnd(order.discountAmount)}</p>}
      </Card>
      {order.paymentMethod === "INTERNET_BANKING" && (
        <div className="w-full text-left"><BankTransfer orderNumber={order.orderNumber} amount={order.totalAmount} /></div>
      )}
      <div className="flex gap-3">
        <Link href={`/account/orders/${order.orderNumber}`} className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm hover:bg-zinc-50">
          Xem đơn hàng
        </Link>
        <Link href="/products" className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark">
          Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );
}
