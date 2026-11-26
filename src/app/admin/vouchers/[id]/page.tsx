import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusBadge } from "@/components/order-status";
import { Avatar, DataTable, EmptyRow, IconLink, PageTitle, StatCard, Td, Tr } from "@/components/admin-ui";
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
  const totalRevenue = usage.reduce((s, u) => s + u.totalAmount, 0);

  return (
    <>
      <PageTitle icon="ticket" back={{ href: "/admin/vouchers", label: "Mã giảm giá" }} subtitle={voucher.description ?? undefined}>
        Lịch sử dùng mã <span className="font-mono text-brand">{voucher.code}</span>
      </PageTitle>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard icon="receipt" label="Số đơn đã dùng" value={`${usage.length}${voucher.usageLimit != null ? ` / ${voucher.usageLimit}` : ""}`} />
        <StatCard icon="tag" label="Tổng tiền đã giảm" value={formatVnd(totalDiscount)} />
        <StatCard icon="money" label="Doanh thu từ các đơn" value={formatVnd(totalRevenue)} />
      </div>
      <DataTable
        minWidth={760}
        columns={[{ label: "Đơn hàng" }, { label: "Khách hàng" }, { label: "Ngày" }, { label: "Giảm", align: "right" }, { label: "Tổng đơn", align: "right" }, { label: "Trạng thái" }, { label: "", align: "right" }]}
      >
        {usage.map((u) => {
          const name = [u.lastName, u.firstName].filter(Boolean).join(" ") || u.email;
          return (
            <Tr key={u.orderId}>
              <Td><Link href={`/admin/orders/${u.orderId}`} className="font-mono text-[13px] font-medium hover:text-brand">{u.orderNumber}</Link></Td>
              <Td>
                <div className="flex items-center gap-2.5">
                  <Avatar name={name} className="size-8 text-xs" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{name}</p>
                    <p className="truncate text-xs text-ink-soft">{u.email}</p>
                  </div>
                </div>
              </Td>
              <Td className="whitespace-nowrap text-ink/75">{formatDateTime(u.createdAt)}</Td>
              <Td align="right" className="text-brand">-{formatVnd(u.discountAmount)}</Td>
              <Td align="right" className="font-medium">{formatVnd(u.totalAmount)}</Td>
              <Td><OrderStatusBadge status={u.status} /></Td>
              <Td align="right"><IconLink href={`/admin/orders/${u.orderId}`} icon="eye" label="Xem đơn" /></Td>
            </Tr>
          );
        })}
        {!usage.length && <EmptyRow colSpan={7} icon="ticket">Chưa có đơn nào dùng mã này.</EmptyRow>}
      </DataTable>
    </>
  );
}
