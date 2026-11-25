import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusBadge } from "@/components/order-status";
import { Card, PageTitle } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd } from "@/lib/format";
import { adminGetVoucher, voucherUsage } from "@/services/voucher";

export default async function VoucherUsagePage({ params }: PageProps<"/admin/vouchers/[id]">) {
  await requirePageRole("ADMIN");
  const voucherId = Number((await params).id);
  const voucher = Number.isInteger(voucherId) ? await adminGetVoucher(voucherId) : null;
  if (!voucher) notFound();
  const usage = await voucherUsage(voucher.id);
  const totalDiscount = usage.reduce((s, u) => s + u.discountAmount, 0);

  return (
    <>
      <Link href="/admin/vouchers" className="mb-2 inline-block text-sm text-zinc-500 hover:text-brand">← Voucher</Link>
      <PageTitle>Lịch sử dùng <span className="font-mono">{voucher.code}</span></PageTitle>
      <p className="mb-4 text-sm text-zinc-600">{usage.length} đơn · tổng giảm {formatVnd(totalDiscount)}</p>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr><th className="px-4 py-3">Đơn</th><th className="px-4 py-3">Khách</th><th className="px-4 py-3">Ngày</th><th className="px-4 py-3 text-right">Giảm</th><th className="px-4 py-3 text-right">Tổng đơn</th><th className="px-4 py-3">Trạng thái</th></tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {usage.map((u) => (
              <tr key={u.orderId}>
                <td className="px-4 py-3"><Link href={`/admin/orders/${u.orderId}`} className="font-mono text-brand hover:underline">{u.orderNumber}</Link></td>
                <td className="px-4 py-3">{[u.lastName, u.firstName].filter(Boolean).join(" ")}<br /><span className="text-xs text-zinc-500">{u.email}</span></td>
                <td className="px-4 py-3 text-zinc-600">{formatDateTime(u.createdAt)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatVnd(u.discountAmount)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatVnd(u.totalAmount)}</td>
                <td className="px-4 py-3"><OrderStatusBadge status={u.status} /></td>
              </tr>
            ))}
            {!usage.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-zinc-500">Chưa có đơn nào dùng mã này.</td></tr>}
          </tbody>
        </table>
      </Card>
    </>
  );
}
