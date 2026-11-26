import Link from "next/link";
import { Suspense } from "react";
import { getCurrentProfile } from "@/lib/auth";
import { getCartCount } from "@/services/cart";
import { listActiveCategories } from "@/services/catalog";
import { getStoreConfig } from "@/services/config";
import { listNotifications } from "@/services/notification";
import { AccountButton } from "./account-button";
import { AnnouncementTicker, HeaderBar } from "./header-bar";
import { icon, userIcon } from "./icons";
import { NotificationBell } from "./notification-bell";

/**
 * Static shell + streamed slots: the bar renders instantly, while the
 * announcement, category menu and account/cart icons read the DB / session
 * behind their own Suspense boundaries.
 */
export function Header() {
  return (
    <>
      <Suspense fallback={null}>
        <Announcement />
      </Suspense>
      <HeaderBar
        shopLinks={
          <Suspense fallback={<BaseShopLinks variant="desktop" />}>
            <ShopLinks variant="desktop" />
          </Suspense>
        }
        shopLinksMobile={
          <Suspense fallback={<BaseShopLinks variant="mobile" />}>
            <ShopLinks variant="mobile" />
          </Suspense>
        }
        actions={
          <Suspense fallback={<CartIcon count={0} />}>
            <HeaderActions />
          </Suspense>
        }
        instagram={
          <Suspense fallback={null}>
            <InstagramLink />
          </Suspense>
        }
      />
    </>
  );
}

async function Announcement() {
  const store = await getStoreConfig();
  return <AnnouncementTicker messages={store.announcement} />;
}

async function InstagramLink() {
  const { instagram } = await getStoreConfig();
  return instagram ? <a href={instagram} className="text-[13px] text-ink-soft">Instagram</a> : null;
}

const linkCls = {
  desktop: "block px-5 py-2 text-[13px] text-ink/75 hover:text-ink hover:underline hover:underline-offset-4",
  mobile: "block py-1.5 text-[15px] text-ink/75",
};

function BaseShopLinks({ variant }: { variant: "desktop" | "mobile" }) {
  return (
    <>
      <li><Link href="/products" className={linkCls[variant]}>Tất cả</Link></li>
      <li><Link href="/products?sale=1" className={linkCls[variant]}>Đang giảm giá</Link></li>
      <li><Link href="/products?new=1" className={linkCls[variant]}>Hàng mới</Link></li>
    </>
  );
}

async function ShopLinks({ variant }: { variant: "desktop" | "mobile" }) {
  const categories = (await listActiveCategories()).filter((c) => c.parentId == null);
  return (
    <>
      <BaseShopLinks variant={variant} />
      {categories.map((c) => (
        <li key={c.id}>
          <Link href={`/products?category=${c.slug}`} className={linkCls[variant]}>{c.name}</Link>
        </li>
      ))}
    </>
  );
}

function CartIcon({ count }: { count: number }) {
  return (
    <Link href="/cart" className="relative -mr-2 p-2" aria-label={`Giỏ hàng${count ? `, ${count} sản phẩm` : ""}`}>
      <svg {...icon}><path d="M5.5 8h13l-1 12.5h-11L5.5 8Z" strokeLinejoin="round" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
      {count > 0 && (
        <span className="absolute bottom-1 right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-medium text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

async function HeaderActions() {
  const me = await getCurrentProfile();
  if (!me) {
    return (
      <>
        <AccountButton />
        <CartIcon count={0} />
      </>
    );
  }
  const [count, notes] = await Promise.all([getCartCount(me.id), listNotifications(me.id, 20)]);
  const isStaff = me.role === "ADMIN" || me.role === "STAFF";
  return (
    <>
      <NotificationBell userId={me.id} initial={notes} />
      <Link href={isStaff ? "/admin" : "/account"} className="p-2" aria-label={isStaff ? "Trang quản lý" : "Tài khoản"} title={isStaff ? "Trang quản lý" : "Tài khoản"}>
        {userIcon}
      </Link>
      <CartIcon count={count} />
    </>
  );
}
