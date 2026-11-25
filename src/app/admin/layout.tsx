import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminBell } from "./admin-bell";

export const metadata: Metadata = { title: { default: "Quản trị", template: "%s | Quản trị Seame" } };

const NAV = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/orders", label: "Đơn hàng" },
  { href: "/admin/returns", label: "Trả hàng" },
  { href: "/admin/revenue", label: "Doanh thu" },
  { href: "/admin/products", label: "Sản phẩm" },
  { href: "/admin/categories", label: "Danh mục" },
  { href: "/admin/vouchers", label: "Voucher" },
  { href: "/admin/reviews", label: "Đánh giá" },
  { href: "/admin/settings", label: "Cài đặt" },
] as const;

/**
 * Static shell. Every admin page calls requirePageRole(...) itself, so a
 * customer who types /admin is redirected before any data is read.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-1">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-zinc-200 bg-white md:flex">
        <Link href="/admin" className="px-5 py-5 text-xl font-bold text-brand">Seame Admin</Link>
        <nav className="flex flex-col px-2 text-sm">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-md px-3 py-2 text-zinc-700 hover:bg-zinc-100">
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="mt-auto px-5 py-4 text-sm text-zinc-500 hover:text-brand">← Về cửa hàng</Link>
      </aside>
      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-4 border-b border-zinc-200 bg-white px-4 py-3">
          <nav className="flex flex-1 gap-4 overflow-x-auto text-sm md:hidden">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="whitespace-nowrap">{n.label}</Link>)}
          </nav>
          <div className="ml-auto">
            <Suspense fallback={null}>
              <AdminBell />
            </Suspense>
          </div>
        </div>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
