import Link from "next/link";
import { Suspense } from "react";
import { signOutAction } from "@/app/(shop)/actions";
import { getCurrentProfile } from "@/lib/auth";
import { getCartCount } from "@/services/cart";
import { listNotifications } from "@/services/notification";
import { NotificationBell } from "./notification-bell";

/** Static chrome renders in the shell; the user part streams in (reads cookies). */
export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="text-2xl font-bold tracking-tight text-brand">
          Seame
        </Link>
        <nav className="hidden gap-5 text-sm font-medium text-zinc-700 md:flex">
          <Link href="/products" className="hover:text-brand">Sản phẩm</Link>
          <Link href="/products?new=1" className="hover:text-brand">Hàng mới</Link>
          <Link href="/track" className="hover:text-brand">Tra cứu đơn</Link>
        </nav>
        <form action="/products" className="ml-auto hidden max-w-xs flex-1 sm:block">
          <input
            name="q"
            type="search"
            placeholder="Tìm sản phẩm…"
            className="h-9 w-full rounded-full border border-zinc-300 bg-zinc-50 px-4 text-sm outline-none focus:border-brand"
          />
        </form>
        <div className="ml-auto flex items-center gap-4 text-sm sm:ml-0">
          <Link href="/wishlist" className="hover:text-brand" aria-label="Yêu thích">♡</Link>
          <Suspense fallback={<span className="w-24" />}>
            <UserNav />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function UserNav() {
  const me = await getCurrentProfile();
  if (!me) {
    return (
      <>
        <Link href="/cart" className="hover:text-brand">Giỏ hàng</Link>
        <Link href="/login" className="rounded-md bg-brand px-3 py-1.5 font-medium text-white hover:bg-brand-dark">
          Đăng nhập
        </Link>
      </>
    );
  }
  const [cartCount, notes] = await Promise.all([getCartCount(me.id), listNotifications(me.id, 20)]);
  const isStaff = me.role === "ADMIN" || me.role === "STAFF";
  return (
    <>
      <NotificationBell userId={me.id} initial={notes} />
      <Link href="/cart" className="relative hover:text-brand">
        Giỏ hàng
        {cartCount > 0 && (
          <span className="absolute -right-4 -top-2 rounded-full bg-brand px-1.5 text-[10px] font-semibold text-white">
            {cartCount}
          </span>
        )}
      </Link>
      <details className="relative">
        <summary className="cursor-pointer list-none pl-2 hover:text-brand">
          {me.firstName || me.email.split("@")[0]} ▾
        </summary>
        <div className="absolute right-0 mt-2 flex w-48 flex-col rounded-md border border-zinc-200 bg-white py-1 shadow-lg">
          <Link href="/account" className="px-4 py-2 hover:bg-zinc-50">Tài khoản</Link>
          <Link href="/account/orders" className="px-4 py-2 hover:bg-zinc-50">Đơn hàng của tôi</Link>
          <Link href="/account/addresses" className="px-4 py-2 hover:bg-zinc-50">Sổ địa chỉ</Link>
          {isStaff && <Link href="/admin" className="px-4 py-2 hover:bg-zinc-50">Trang quản trị</Link>}
          <form action={signOutAction}>
            <button className="w-full px-4 py-2 text-left text-red-600 hover:bg-zinc-50">Đăng xuất</button>
          </form>
        </div>
      </details>
    </>
  );
}
