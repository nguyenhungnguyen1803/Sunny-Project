import Link from "next/link";
import { connection } from "next/server";
import { POLICY_NAV } from "@/lib/nav";
import { getStoreConfig } from "@/services/config";
import { Logo } from "./logo";

const heading = "mb-4 text-[15px] tracking-[0.04em]";
const link = "text-[14px] text-ink/70 hover:text-ink hover:underline hover:underline-offset-4";

/** SEAME footer. Streams in (reads store settings). */
export async function Footer() {
  await connection();
  const shop = await getStoreConfig();
  const contacts = [
    shop.phone && { href: `tel:${shop.phone}`, label: `Hotline: ${shop.phone}` },
    shop.zalo && { href: `https://zalo.me/${shop.zalo}`, label: "Chat Zalo" },
    shop.facebook && { href: shop.facebook, label: "Facebook" },
    shop.instagram && { href: shop.instagram, label: "Instagram" },
    shop.email && { href: `mailto:${shop.email}`, label: shop.email },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <footer className="mt-10 border-t border-line">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-12">
        <div className="lg:col-span-2">
          <Logo className="h-5" label={shop.name} />
          <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-ink/70">{shop.tagline}</p>
        </div>
        <div>
          <p className={heading}>Mua sắm</p>
          <ul className="space-y-2.5">
            <li><Link href="/products" className={link}>Tất cả sản phẩm</Link></li>
            <li><Link href="/products?sale=1" className={link}>Sale</Link></li>
            <li><Link href="/track" className={link}>Tra cứu đơn hàng</Link></li>
            {POLICY_NAV.map((n) => (
              <li key={n.href}><Link href={n.href} className={link}>{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className={heading}>Liên hệ</p>
          <ul className="space-y-2.5">
            {contacts.map((c) => (
              <li key={c.href}><a href={c.href} className={link}>{c.label}</a></li>
            ))}
            {shop.address && <li className="text-[14px] text-ink/70">{shop.address}</li>}
            {contacts.length === 0 && !shop.address && (
              <li className="text-[14px] text-ink/70">Điền thông tin liên hệ ở trang quản lý → Cài đặt</li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-5 py-6 text-[12px] text-ink-soft lg:px-12">
          <p>© {new Date().getFullYear()}, {shop.name.toUpperCase()}</p>
          <p>Thanh toán: COD · Chuyển khoản QR</p>
        </div>
      </div>
    </footer>
  );
}
