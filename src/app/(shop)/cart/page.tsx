import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { getCart } from "@/services/cart";
import { getShippingConfig } from "@/services/config";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Giỏ hàng" };

export default async function CartPage() {
  const me = await getCurrentProfile();
  if (!me) {
    return (
      <div className="px-5 py-20 text-center">
        <h1 className="text-[28px] tracking-[0.04em] lg:text-[34px]">Giỏ hàng</h1>
        <p className="mt-4 text-[14px] text-ink/75">Đăng nhập để xem giỏ hàng và đặt hàng.</p>
        <Link href="/login?next=/cart" className="mt-8 inline-flex h-12 items-center bg-brand px-10 text-[13px] tracking-[0.08em] text-white hover:bg-brand/90">
          Đăng nhập
        </Link>
      </div>
    );
  }
  const [lines, shipping] = await Promise.all([getCart(me.id), getShippingConfig()]);
  return <CartView lines={lines} shipping={shipping} />;
}
