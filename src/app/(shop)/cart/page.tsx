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
      <div className="py-20 text-center">
        <p className="mb-4 text-zinc-600">Đăng nhập để xem giỏ hàng của bạn.</p>
        <Link href="/login?next=/cart" className="rounded-md bg-brand px-5 py-2.5 font-medium text-white">
          Đăng nhập
        </Link>
      </div>
    );
  }
  const [lines, shipping] = await Promise.all([getCart(me.id), getShippingConfig()]);
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Giỏ hàng</h1>
      <CartView lines={lines} shipping={shipping} />
    </>
  );
}
