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
      <div className="py-16 text-center">
        <p className="mb-4 text-zinc-600">Chưa có sản phẩm nào để thanh toán.</p>
        <Link href="/cart" className="text-brand hover:underline">← Về giỏ hàng</Link>
      </div>
    );
  }

  const [addresses, shipping] = await Promise.all([listAddresses(me.id), getShippingConfig()]);
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const shippingFee = shippingFeeFor(subtotal, shipping);

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Thanh toán</h1>
      <CheckoutForm
        source={source}
        lines={lines}
        addresses={addresses}
        subtotal={subtotal}
        shippingFee={shippingFee}
        defaultName={[me.lastName, me.firstName].filter(Boolean).join(" ")}
        defaultPhone={me.phone ?? ""}
      />
    </>
  );
}
