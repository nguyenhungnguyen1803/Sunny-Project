"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { onAddedToCart, type CartNotice } from "@/lib/cart-notice";
import { NAV } from "@/lib/nav";
import { icon } from "./icons";
import { Logo } from "./logo";
import { ProductImage } from "./product-image";

/**
 * SEAME header (ported from SEAME_shop): menu left, logo centre, icons right,
 * search overlay, mobile drawer, "added to cart" panel. Server-rendered parts
 * (category links, account/cart icons) come in as slots.
 */
export function HeaderBar({
  shopLinks,
  shopLinksMobile,
  actions,
  instagram,
}: {
  shopLinks: ReactNode;
  shopLinksMobile: ReactNode;
  actions: ReactNode;
  instagram?: ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notice, setNotice] = useState<CartNotice | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Route change -> close every panel.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setShopOpen(false);
    setSearchOpen(false);
    setNotice(null);
  }

  useEffect(() => onAddedToCart(setNotice), []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 7000);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-header">
        <div className="header-ink relative mx-auto grid h-[72px] max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center px-5 text-ink lg:h-[88px] lg:px-12">
          {/* Left: menu */}
          <nav className="flex items-center" aria-label="Menu chính">
            <button type="button" className="-ml-2 p-2 lg:hidden" aria-label="Mở menu" onClick={() => setMenuOpen(true)}>
              <svg {...icon}><path d="M3 7h18M3 12h18M3 17h18" /></svg>
            </button>
            <ul className="hidden items-center gap-7 lg:flex">
              {NAV.map((n) =>
                "shop" in n ? (
                  <li key={n.href} className="relative" onMouseEnter={() => setShopOpen(true)} onMouseLeave={() => setShopOpen(false)}>
                    <button
                      type="button"
                      aria-expanded={shopOpen}
                      onClick={() => setShopOpen((o) => !o)}
                      className="flex items-center gap-1 py-3 text-[13px] tracking-[0.06em] text-ink/75 hover:text-ink hover:underline hover:underline-offset-4"
                    >
                      {n.label}
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden className={`transition ${shopOpen ? "rotate-180" : ""}`}>
                        <path d="M1.5 3.5 5 7l3.5-3.5" />
                      </svg>
                    </button>
                    {shopOpen && (
                      <ul className="page-ink animate-drop-in absolute left-0 top-full min-w-[220px] border border-line bg-surface py-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
                        {shopLinks}
                      </ul>
                    )}
                  </li>
                ) : (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      className={`text-[13px] tracking-[0.06em] hover:text-ink hover:underline hover:underline-offset-4 ${pathname === n.href ? "text-ink underline underline-offset-4" : "text-ink/75"}`}
                    >
                      {n.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          {/* Centre: logo */}
          <Link href="/" aria-label="SEAME – Trang chủ">
            <Logo className="h-[18px] lg:h-6" />
          </Link>

          {/* Right: search + account + cart */}
          <div className="flex items-center justify-end gap-1">
            <button type="button" className="p-2" aria-label="Tìm kiếm" onClick={() => setSearchOpen((o) => !o)}>
              <svg {...icon}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
            </button>
            {actions}
          </div>

          {/* "Added to cart" panel */}
          {notice && (
            <div role="status" className="page-ink animate-drop-in absolute right-0 top-full z-40 w-full border border-t-0 border-line bg-surface p-6 shadow-[0_12px_32px_rgba(0,0,0,0.08)] sm:right-5 sm:w-[380px] lg:right-12">
              <div className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m4 12 5 5L20 6" /></svg>
                  Đã thêm vào giỏ hàng
                </span>
                <button type="button" onClick={() => setNotice(null)} aria-label="Đóng" className="p-1">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </div>
              <div className="mt-5 flex gap-4">
                <div className="w-16 shrink-0"><ProductImage src={notice.image} alt={notice.name} sizes="64px" /></div>
                <div className="text-[13px]">
                  <p className="text-[14px]">{notice.name}</p>
                  {notice.color && <p className="mt-1 text-ink-soft">Màu: {notice.color}</p>}
                  {notice.size && <p className="text-ink-soft">Size: {notice.size}</p>}
                </div>
              </div>
              <div className="mt-6 space-y-3">
                <Link href="/cart" className="flex h-12 items-center justify-center bg-brand text-[13px] tracking-[0.08em] text-white hover:bg-brand/90">
                  Xem giỏ hàng & thanh toán
                </Link>
                <button type="button" onClick={() => setNotice(null)} className="w-full pt-1 text-center text-[13px] underline underline-offset-4">
                  Tiếp tục mua sắm
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Search overlay */}
        {searchOpen && (
          <div className="animate-drop-in absolute inset-x-0 top-0 z-50 flex h-full items-center border-b border-line bg-surface px-5 lg:px-12">
            <form action="/products" className="mx-auto flex w-full max-w-3xl items-center gap-3">
              <div className="relative flex-1">
                <input ref={searchRef} name="q" placeholder="Tìm kiếm" aria-label="Tìm kiếm sản phẩm"
                  className="h-12 w-full border border-ink/60 bg-surface px-4 pr-12 text-[15px] outline-none focus:border-ink" />
                <button type="submit" aria-label="Tìm" className="absolute right-3 top-1/2 -translate-y-1/2 p-1">
                  <svg {...icon}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
                </button>
              </div>
              <button type="button" aria-label="Đóng tìm kiếm" className="p-2" onClick={() => setSearchOpen(false)}>
                <svg {...icon}><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Phone menu: drawer from the left */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Đóng menu" className="absolute inset-0 bg-black/30" onClick={() => setMenuOpen(false)} />
          <nav className="animate-drop-in absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-surface" aria-label="Menu">
            <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
              <Logo className="h-4" />
              <button type="button" aria-label="Đóng menu" className="-mr-2 p-2" onClick={() => setMenuOpen(false)}>
                <svg {...icon}><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <ul className="flex-1 overflow-y-auto px-5 py-4">
              <li><Link href="/" className="block py-3 text-[17px]">Trang chủ</Link></li>
              <li className="py-3">
                <p className="text-[17px]">Cửa hàng</p>
                <ul className="mt-2 space-y-1 border-l border-line pl-4">{shopLinksMobile}</ul>
              </li>
              {NAV.filter((n) => !("shop" in n) && n.href !== "/").map((n) => (
                <li key={n.href}><Link href={n.href} className="block py-3 text-[17px]">{n.label}</Link></li>
              ))}
              <li><Link href="/track" className="block py-3 text-[17px]">Tra cứu đơn</Link></li>
              <li><Link href="/wishlist" className="block py-3 text-[17px]">Yêu thích</Link></li>
            </ul>
            <div className="flex items-center justify-between border-t border-line px-5 py-5 text-[14px]">
              <Link href="/account" className="flex items-center gap-2">
                <svg {...icon}><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c.8-4 3.9-6 7.5-6s6.7 2 7.5 6" strokeLinecap="round" /></svg>
                Tài khoản
              </Link>
              {instagram}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

/** Rotating announcement strip above the header. */
export function AnnouncementTicker({ messages }: { messages: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (messages.length < 2) return;
    const t = setInterval(() => setI((m) => (m + 1) % messages.length), 4500);
    return () => clearInterval(t);
  }, [messages.length]);
  if (!messages.length) return null;
  return (
    <div className="bg-brand text-white">
      <p key={i} className="animate-drop-in mx-auto max-w-[1400px] px-5 py-2.5 text-center text-[12px] tracking-[0.08em]">
        {messages[i % messages.length]}
      </p>
    </div>
  );
}
