import type { Metadata } from "next";
import Link from "next/link";
import { requirePageRole } from "@/lib/auth";
import { listAddresses } from "@/services/address";
import { getCart, type CartLine } from "@/services/cart";
import { getProductById } from "@/services/catalog";
import { getShippingConfig, shippingFeeFor } from "@/services/config";
import { primaryImage, unitPrice } from "@/lib/pricing";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Thanh toán" };

type Summary = Pick<CartLine, "name" | "size" | "color" | "quantity" | "unitPrice" | "imageUrl">;

/** Preview only: prices are recomputed on the server when the order is placed. */
async function buyNowSummary(raw: string) {
  const [pid, vid, q] = raw.split(":").map(Number);
  if (!Number.isInteger(pid) || pid <= 0) return null;
  const product = await getProductById(pid);
  if (!product) return null;
  const variant = vid ? product.variants.find((v) => v.id === vid) ?? null : null;
  const quantity = Math.min(Math.max(1, q || 1), 99);
  const line: Summary = {
    name: product.name,
    size: variant?.size ?? null,
    color: variant?.color ?? null,
    quantity,
    unitPrice: unitPrice(product, variant),
    imageUrl: primaryImage(product.images),
  };
  return { line, buyNow: { productId: pid, productVariantId: variant?.id ?? null, quantity } };
}

export default async function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  const me = await requirePageRole();
  const sp = await searchParams;
  const items = typeof sp.items === "string" ? sp.items : undefined;
  const buyNowRaw = typeof sp.buyNow === "string" ? sp.buyNow : undefined;

  let lines: Summary[] = [];
  let source: { cartItemIds?: number[]; buyNow?: { productId: number; productVariantId: number | null; quantity: number } } = {};

  if (buyNowRaw) {
    const bn = await buyNowSummary(buyNowRaw);
    if (bn) {
      lines = [bn.line];
      source = { buyNow: bn.buyNow };
    }
  } else if (items) {
    const ids = items.split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0);
    const cart = (await getCart(me.id)).filter((l) => ids.includes(l.id));
    lines = cart;
    source = { cartItemIds: cart.map((l) => l.id) };
  }

  if (!lines.length) {
    return (
      <div className="px-5 py-20 text-center">
        <h1 className="text-[28px] tracking-[0.04em] lg:text-[34px]">Chưa có sản phẩm để thanh toán</h1>
        <Link href="/cart" className="mt-8 inline-flex h-12 items-center bg-brand px-10 text-[13px] tracking-[0.08em] text-white hover:bg-brand/90">
          Về giỏ hàng
        </Link>
      </div>
    );
  }

  const [addresses, shipping] = await Promise.all([listAddresses(me.id), getShippingConfig()]);
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const shippingFee = shippingFeeFor(subtotal, shipping);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pb-16 pt-10 lg:px-12 lg:pt-14">
      <div className="mb-8 flex items-end justify-between">
        <h1 className="text-[28px] tracking-[0.04em] lg:text-[34px]">Thanh toán</h1>
        <Link href="/cart" className="text-[13px] underline underline-offset-4">Quay lại giỏ hàng</Link>
      </div>
      <CheckoutForm
        source={source}
        lines={lines}
        addresses={addresses}
        subtotal={subtotal}
        shippingFee={shippingFee}
        freeThreshold={shipping.freeShippingEnabled ? shipping.freeThreshold : null}
        defaultName={[me.lastName, me.firstName].filter(Boolean).join(" ")}
        defaultPhone={me.phone ?? ""}
      />
    </div>
  );
}
