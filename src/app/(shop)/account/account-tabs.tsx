"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/account", label: "Tổng quan", icon: "grid" },
  { href: "/account/orders", label: "Đơn hàng của tôi", icon: "package" },
  { href: "/account/addresses", label: "Sổ địa chỉ", icon: "mapPin" },
  { href: "/wishlist", label: "Sản phẩm yêu thích", icon: "heart" },
  { href: "/track", label: "Tra cứu đơn hàng", icon: "search" },
];

/** Vertical menu with icons on desktop, scrolling pills on phones. */
export function AccountTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Tài khoản" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0">
      {TABS.map((t) => {
        const on = t.href === "/account" ? path === t.href : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={`group flex shrink-0 items-center gap-3 whitespace-nowrap border px-4 py-2.5 text-[13px] tracking-[0.04em] transition lg:border-0 lg:border-l-2 lg:py-3 ${
              on
                ? "border-brand bg-brand text-white lg:bg-brand/10 lg:text-brand"
                : "border-line bg-white/60 text-ink/75 hover:text-brand lg:border-transparent lg:bg-transparent lg:hover:bg-brand/5"
            }`}
          >
            <Icon name={t.icon} size={18} />
            <span className="flex-1">{t.label}</span>
            <Icon name="chevronRight" size={14} className={`hidden lg:block ${on ? "" : "opacity-0 transition group-hover:opacity-60"}`} />
          </Link>
        );
      })}
    </nav>
  );
}
