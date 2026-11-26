import Link from "next/link";
import { OrderStatusBadge } from "@/components/order-status";
import { ButtonLink, Card, DataTable, EmptyRow, IconLink, PageTitle, StatCard, Td, Tr } from "@/components/admin-ui";
import { Icon, type IconName } from "@/components/icons";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd } from "@/lib/format";
import { adminDashboardStats } from "@/services/order";

export default async function AdminDashboard() {
  const me = await requirePageRole("ADMIN", "STAFF");
  const s = await adminDashboardStats();
  const isAdmin = me.role === "ADMIN";

  const shortcuts: { href: string; icon: IconName; label: string; admin?: boolean }[] = [
    { href: "/admin/products/new", icon: "plus", label: "Thêm sản phẩm", admin: true },
    { href: "/admin/orders?status=PENDING", icon: "clock", label: "Duyệt đơn chờ" },
    { href: "/admin/vouchers", icon: "ticket", label: "Tạo mã giảm giá", admin: true },
    { href: "/admin/revenue", icon: "chart", label: "Xem doanh thu", admin: true },
    { href: "/admin/users", icon: "users", label: "Quản lý người dùng", admin: true },
    { href: "/admin/settings", icon: "settings", label: "Cấu hình shop", admin: true },
  ];

  return (
    <>
      <PageTitle
        icon="grid"
        subtitle={`Xin chào ${me.firstName || ""}, đây là tình hình cửa hàng hôm nay.`}
        actions={isAdmin && <ButtonLink href="/admin/products/new" icon="plus">Thêm sản phẩm</ButtonLink>}
      >
        Tổng quan
      </PageTitle>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard icon="money" label="Doanh thu (đơn đã giao)" value={formatVnd(s.revenue)} href={isAdmin ? "/admin/revenue" : undefined} />
        <StatCard icon="receipt" label="Tổng đơn hàng" value={s.orders.toLocaleString("vi-VN")} href="/admin/orders" />
        <StatCard icon="clock" label="Đơn hôm nay" value={s.todayOrders.toLocaleString("vi-VN")} href="/admin/orders" />
        <StatCard icon="alert" label="Chờ xác nhận" value={s.pending.toLocaleString("vi-VN")} href="/admin/orders?status=PENDING" tone={s.pending ? "brand" : "default"} sub={s.pending ? "Cần xử lý ngay" : "Không có đơn chờ"} />
        <StatCard icon="package" label="Sắp hết hàng" value={s.lowStock.toLocaleString("vi-VN")} href={isAdmin ? "/admin/products" : undefined} tone={s.lowStock ? "warn" : "default"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <DataTable
          minWidth={640}
          toolbar={
            <>
              <h2 className="flex items-center gap-2 text-[15px] font-semibold"><Icon name="receipt" size={18} className="text-brand" /> Đơn hàng mới nhất</h2>
              <ButtonLink href="/admin/orders" variant="secondary" className="h-8">Xem tất cả <Icon name="chevronRight" size={14} /></ButtonLink>
            </>
          }
          columns={[{ label: "Mã đơn" }, { label: "Khách hàng" }, { label: "Ngày đặt" }, { label: "Tổng tiền", align: "right" }, { label: "Trạng thái" }, { label: "", align: "right" }]}
        >
          {s.recent.map((o) => (
            <Tr key={o.id}>
              <Td><Link href={`/admin/orders/${o.id}`} className="font-mono text-[13px] font-medium hover:text-brand">{o.orderNumber}</Link></Td>
              <Td>{o.shippingName}</Td>
              <Td className="whitespace-nowrap text-ink-soft">{formatDateTime(o.createdAt)}</Td>
              <Td align="right" className="font-medium">{formatVnd(o.totalAmount)}</Td>
              <Td><OrderStatusBadge status={o.status} /></Td>
              <Td align="right"><IconLink href={`/admin/orders/${o.id}`} icon="eye" label="Xem đơn" /></Td>
            </Tr>
          ))}
          {!s.recent.length && <EmptyRow colSpan={6} icon="receipt">Chưa có đơn hàng.</EmptyRow>}
        </DataTable>

        <Card title="Lối tắt" icon="grid" className="h-fit">
          <div className="grid grid-cols-2 gap-2 xl:grid-cols-1">
            {shortcuts
              .filter((x) => isAdmin || !x.admin)
              .map((x) => (
                <Link key={x.href} href={x.href} className="group flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-sm transition hover:border-brand/40 hover:bg-brand/5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand"><Icon name={x.icon} size={16} /></span>
                  <span className="flex-1">{x.label}</span>
                  <Icon name="chevronRight" size={14} className="text-ink-soft transition group-hover:translate-x-0.5 group-hover:text-brand" />
                </Link>
              ))}
          </div>
        </Card>
      </div>
    </>
  );
}
