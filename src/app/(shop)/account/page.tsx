import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { OrderStatusBadge } from "@/components/order-status";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd } from "@/lib/format";
import { listAddresses } from "@/services/address";
import { listMyOrders } from "@/services/order";
import { AccountHeader, ButtonLink, Panel, StatTile, panelCls } from "./parts";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const me = await requirePageRole();
  const [orders, addresses] = await Promise.all([listMyOrders(me.id), listAddresses(me.id)]);
  const count = (...s: string[]) => orders.filter((o) => s.includes(o.status)).length;
  const active = count("PENDING", "PROCESSING");
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const recent = orders.slice(0, 3);
  const firstName = me.firstName || me.lastName || "bạn";

  return (
    <div className="flex flex-col gap-6">
      <AccountHeader icon="grid" title={`Xin chào, ${firstName}`} desc="Quản lý thông tin, đơn hàng và địa chỉ giao hàng của bạn." />

      {/* Order stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile href="/account/orders" icon="receipt" label="Tất cả đơn hàng" value={orders.length} />
        <StatTile href="/account/orders?status=PENDING" icon="clock" label="Chờ xử lý" value={active} highlight={active > 0} />
        <StatTile href="/account/orders?status=SHIPPING" icon="truck" label="Đang giao" value={count("SHIPPING")} />
        <StatTile href="/account/orders?status=DELIVERED" icon="check" label="Đã hoàn thành" value={count("DELIVERED")} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel icon="user" title="Thông tin cá nhân" desc="Tên và số điện thoại dùng khi giao hàng">
          <ProfileForm email={me.email ?? ""} firstName={me.firstName ?? ""} lastName={me.lastName ?? ""} phone={me.phone ?? ""} />
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel
            icon="mapPin"
            title="Địa chỉ mặc định"
            action={<Link href="/account/addresses" className="inline-flex items-center gap-1 text-[12px] text-ink/70 hover:text-brand">Quản lý <Icon name="chevronRight" size={14} /></Link>}
          >
            {defaultAddress ? (
              <div className="space-y-2 text-[14px]">
                <p className="flex items-center gap-2"><Icon name="user" size={16} className="text-ink-soft" />{defaultAddress.recipientName}</p>
                <p className="flex items-center gap-2"><Icon name="phone" size={16} className="text-ink-soft" />{defaultAddress.phone}</p>
                <p className="flex items-start gap-2 text-ink/80">
                  <Icon name="home" size={16} className="mt-0.5 shrink-0 text-ink-soft" />
                  {[defaultAddress.addressLine1, defaultAddress.addressLine2, defaultAddress.state, defaultAddress.city].filter(Boolean).join(", ")}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3">
                <p className="text-[13px] text-ink-soft">Bạn chưa lưu địa chỉ giao hàng nào.</p>
                <ButtonLink href="/account/addresses" icon="plus" variant="secondary">Thêm địa chỉ</ButtonLink>
              </div>
            )}
          </Panel>

          <Panel icon="shield" title="Bảo mật">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[13px] text-ink/75"><Icon name="lock" size={16} className="text-ink-soft" /> Mật khẩu đăng nhập</p>
              <ButtonLink href="/forgot-password" icon="edit" variant="secondary">Đổi mật khẩu</ButtonLink>
            </div>
          </Panel>
        </div>
      </div>

      {/* Recent orders */}
      <Panel
        icon="package"
        title="Đơn hàng gần đây"
        action={orders.length > 0 && <Link href="/account/orders" className="inline-flex items-center gap-1 text-[12px] text-ink/70 hover:text-brand">Xem tất cả <Icon name="chevronRight" size={14} /></Link>}
      >
        {recent.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-ink-soft">Bạn chưa có đơn hàng nào.</p>
            <ButtonLink href="/products" icon="bag">Mua sắm ngay</ButtonLink>
          </div>
        ) : (
          <ul className="-my-2 divide-y divide-line">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.orderNumber}`} className="group flex items-center gap-4 py-3">
                  <div className="relative size-14 shrink-0 overflow-hidden bg-muted">
                    {o.items[0]?.imageUrl && <Image src={o.items[0].imageUrl} alt="" fill sizes="56px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] tracking-[0.04em]">{o.orderNumber}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-soft">
                      <Icon name="clock" size={13} /> {formatDateTime(o.createdAt)} · {o.items.length} sản phẩm
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <OrderStatusBadge status={o.status} />
                    <p className="mt-1 text-[14px]">{formatVnd(o.totalAmount)}</p>
                  </div>
                  <Icon name="chevronRight" size={16} className="text-ink/30 transition group-hover:translate-x-0.5 group-hover:text-brand" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* Shortcuts */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { href: "/products", icon: "bag" as const, title: "Tiếp tục mua sắm", text: "Xem hàng mới về" },
          { href: "/wishlist", icon: "heart" as const, title: "Sản phẩm yêu thích", text: "Những món bạn đã lưu" },
          { href: "/track", icon: "search" as const, title: "Tra cứu đơn hàng", text: "Kiểm tra bằng mã đơn" },
        ].map((s) => (
          <Link key={s.href} href={s.href} className={`${panelCls} group flex items-center gap-3 p-4 transition hover:border-brand`}>
            <Icon name={s.icon} className="text-brand" />
            <span className="flex-1">
              <span className="block text-[14px]">{s.title}</span>
              <span className="block text-[12px] text-ink-soft">{s.text}</span>
            </span>
            <Icon name="chevronRight" size={16} className="text-ink/30 transition group-hover:translate-x-0.5 group-hover:text-brand" />
          </Link>
        ))}
      </div>
    </div>
  );
}
