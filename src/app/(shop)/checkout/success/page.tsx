import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BankTransfer } from "@/components/bank-transfer";
import { requirePageRole } from "@/lib/auth";
import { formatVnd, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { getStoreConfig } from "@/services/config";
import { getMyOrderByNumber } from "@/services/order";

export const metadata: Metadata = { title: "Đặt hàng thành công", robots: { index: false } };

export default async function OrderSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  const me = await requirePageRole();
  const { order: orderNumber } = await searchParams;
  if (typeof orderNumber !== "string") notFound();
  const [order, store] = await Promise.all([getMyOrderByNumber(me.id, orderNumber), getStoreConfig()]);
  if (!order) notFound();

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 px-5 py-16 text-center">
      <h1 className="text-[28px] tracking-[0.04em]">Cảm ơn bạn đã đặt hàng!</h1>
      <p>
        Mã đơn của bạn: <strong className="font-medium tracking-[0.08em]">{order.orderNumber}</strong>
      </p>
      <p className="text-ink-soft">{store.name.toUpperCase()} sẽ gọi hoặc nhắn tin xác nhận đơn trong thời gian sớm nhất.</p>

      <dl className="space-y-1 border border-line p-6 text-left text-[14px]">
        <div className="flex justify-between gap-4"><dt className="text-ink-soft">Tổng tiền</dt><dd>{formatVnd(order.totalAmount)}</dd></div>
        {order.discountAmount > 0 && (
          <div className="flex justify-between gap-4"><dt className="text-ink-soft">Đã giảm</dt><dd>−{formatVnd(order.discountAmount)}</dd></div>
        )}
        <div className="flex justify-between gap-4"><dt className="text-ink-soft">Thanh toán</dt><dd>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-ink-soft">Người nhận</dt><dd className="text-right">{order.shippingName} · {order.shippingPhone}</dd></div>
        <div className="pt-1 text-ink/75">{order.shippingAddressText}</div>
      </dl>

      {order.paymentMethod === "INTERNET_BANKING" && <BankTransfer orderNumber={order.orderNumber} amount={order.totalAmount} />}

      <div className="flex flex-wrap justify-center gap-3">
        <Link href={`/account/orders/${order.orderNumber}`} className="inline-flex h-12 items-center border border-ink px-8 text-[13px] tracking-[0.08em] hover:outline hover:outline-1">
          Xem đơn hàng
        </Link>
        <Link href="/products" className="inline-flex h-12 items-center bg-brand px-8 text-[13px] tracking-[0.08em] text-white hover:bg-brand/90">
          Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );
}
