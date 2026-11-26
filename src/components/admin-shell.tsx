"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useState, type ReactNode } from "react";
import { signOutAction } from "@/app/(shop)/actions";
import { Icon, type IconName } from "./icons";
import { Logo } from "./logo";

/** Admin frame: white sidebar (desktop) / top bar + slide-down menu (phone), sticky top bar. */

export type AdminCounts = { orders?: number; returns?: number; reviews?: number };

type Item = { href: string; label: string; icon: IconName; badge?: keyof AdminCounts };

const GROUPS: { title?: string; items: Item[] }[] = [
  { items: [{ href: "/admin", label: "Tổng quan", icon: "grid" }] },
  {
    title: "Bán hàng",
    items: [
      { href: "/admin/orders", label: "Đơn hàng", badge: "orders", icon: "receipt" },
      { href: "/admin/returns", label: "Đổi trả", badge: "returns", icon: "arrowLeftRight" },
      { href: "/admin/reviews", label: "Đánh giá", badge: "reviews", icon: "star" },
    ],
  },
  {
    title: "Hàng hóa",
    items: [
      { href: "/admin/products", label: "Sản phẩm", icon: "tag" },
      { href: "/admin/categories", label: "Danh mục", icon: "list" },
    ],
  },
  {
    title: "Kinh doanh",
    items: [
      { href: "/admin/vouchers", label: "Mã giảm giá", icon: "ticket" },
      { href: "/admin/revenue", label: "Doanh thu & lợi nhuận", icon: "chart" },
    ],
  },
  {
    title: "Hệ thống",
    items: [
      { href: "/admin/users", label: "Người dùng", icon: "users" },
      { href: "/admin/settings", label: "Cấu hình shop", icon: "settings" },
    ],
  },
];

const ALL = GROUPS.flatMap((g) => g.items);
const isActive = (path: string, href: string) => (href === "/admin" ? path === href : path.startsWith(href));

function Badge({ counts, k, on }: { counts: Promise<AdminCounts>; k: keyof AdminCounts; on: boolean }) {
  // Always call use(): calling it conditionally breaks React's Suspense replay.
  const n = use(counts)[k] ?? 0;
  if (n <= 0) return null;
  return (
    <span className={`min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold tabular-nums ${on ? "bg-brand text-white" : "bg-warn/10 text-warn"}`}>{n}</span>
  );
}

function PendingTotal({ counts }: { counts: Promise<AdminCounts> }) {
  const c = use(counts);
  const n = (c.orders ?? 0) + (c.returns ?? 0) + (c.reviews ?? 0);
  return n > 0 ? <span className="rounded-full bg-warn px-1.5 text-[11px] font-semibold text-white">{n}</span> : null;
}

function Nav({ path, counts }: { path: string; counts: Promise<AdminCounts> }) {
  return (
    <nav className="flex flex-col gap-5">
      {GROUPS.map((g, i) => (
        <div key={i} className="flex flex-col gap-0.5">
          {g.title && <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft/80">{g.title}</p>}
          {g.items.map((n) => {
            const on = isActive(path, n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? "page" : undefined}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                  on ? "bg-brand/10 font-medium text-brand" : "text-ink/70 hover:bg-muted hover:text-ink"
                }`}
              >
                {on && <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-brand" />}
                <Icon name={n.icon} size={18} />
                <span className="flex-1">{n.label}</span>
                {n.badge && (
                  <Suspense fallback={null}>
                    <Badge counts={counts} k={n.badge} on={on} />
                  </Suspense>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({ children, counts, topRight }: { children: ReactNode; counts: Promise<AdminCounts>; topRight?: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    setOpen(false);
  }

  const signOut = (
    <form action={signOutAction}>
      <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink/70 transition hover:bg-warn/10 hover:text-warn">
        <Icon name="logout" size={18} />
        Đăng xuất
      </button>
    </form>
  );

  const current = ALL.filter((n) => isActive(path, n.href)).at(-1);

  return (
    <div className="admin-theme min-h-screen w-full lg:flex">
      {/* Desktop: sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-card px-3 py-5 lg:flex">
        <Link href="/admin" className="mb-7 flex items-center gap-2.5 px-3">
          <Logo className="h-[18px]" />
          <span className="rounded-md bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand">Admin</span>
        </Link>
        <Nav path={path} counts={counts} />
        <div className="mt-auto border-t border-line pt-3">{signOut}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar (all sizes) */}
        <header className="sticky top-0 z-30 border-b border-line bg-card/90 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-3 px-4 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-label="Menu"
                className="relative -ml-1 rounded-lg p-2 hover:bg-muted lg:hidden"
              >
                <Icon name={open ? "x" : "list"} />
                <span className="absolute -right-0.5 -top-0.5">
                  <Suspense fallback={null}>
                    <PendingTotal counts={counts} />
                  </Suspense>
                </span>
              </button>
              <Link href="/admin" className="lg:hidden">
                <Logo className="h-4" />
              </Link>
              <p className="hidden min-w-0 items-center gap-1.5 truncate text-sm text-ink-soft lg:flex">
                <Link href="/admin" className="hover:text-brand">Quản lý</Link>
                {current && current.href !== "/admin" && (
                  <>
                    <Icon name="chevronRight" size={14} />
                    <span className="truncate font-medium text-ink">{current.label}</span>
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <a href="/" target="_blank" className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-muted hover:text-brand sm:inline-flex">
                <Icon name="external" size={16} /> Xem cửa hàng
              </a>
              {topRight}
            </div>
          </div>
          {open && (
            <div className="max-h-[80vh] overflow-y-auto border-t border-line bg-card px-3 py-4 lg:hidden">
              <Nav path={path} counts={counts} />
              <div className="mt-4 border-t border-line pt-3">{signOut}</div>
            </div>
          )}
        </header>

        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
