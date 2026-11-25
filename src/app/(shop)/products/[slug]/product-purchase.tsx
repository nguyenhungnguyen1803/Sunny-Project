"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Alert, Button, Input, cn } from "@/components/ui";
import { WishlistButton } from "@/components/wishlist-button";
import { formatVnd } from "@/lib/format";
import { listPrice, unitPrice } from "@/lib/pricing";
import { addToCartAction, notifyWhenInStockAction } from "../../actions";

type Variant = {
  id: number;
  size: string | null;
  color: string | null;
  price: number | null;
  salePrice: number | null;
  stockQuantity: number;
};
type Product = { id: number; price: number; salePrice: number | null; stockQuantity: number };

const uniq = (xs: (string | null)[]) => [...new Set(xs.filter((x): x is string => !!x))];

/** "Báo tôi khi có hàng" (Sunny: StockNotificationController). */
function BackInStock({ productId, variantId }: { productId: number; variantId: number | null }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (done) return <Alert kind="success">Shop sẽ email cho bạn ngay khi có hàng.</Alert>;
  return (
    <form
      className="flex flex-col gap-2 rounded-md border border-zinc-200 bg-white p-3 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setError(null);
          const res = await notifyWhenInStockAction(email, productId, variantId);
          if (res.ok) setDone(true);
          else setError(res.error);
        });
      }}
    >
      <p className="font-medium">Hết hàng. Nhận email khi có hàng trở lại:</p>
      <div className="flex gap-2">
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email của bạn" className="h-9" />
        <Button type="submit" variant="secondary" className="h-9" disabled={pending}>Báo tôi</Button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}

export function ProductPurchase({ product, variants }: { product: Product; variants: Variant[] }) {
  const router = useRouter();
  const sizes = uniq(variants.map((v) => v.size));
  const colors = uniq(variants.map((v) => v.color));
  const [size, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);
  const [color, setColor] = useState<string | null>(colors.length === 1 ? colors[0] : null);
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const hasVariants = variants.length > 0;
  const variant = useMemo(
    () =>
      hasVariants
        ? variants.find(
            (v) => (sizes.length === 0 || v.size === size) && (colors.length === 0 || v.color === color),
          ) ?? null
        : null,
    [variants, hasVariants, sizes.length, colors.length, size, color],
  );
  const needsChoice = hasVariants && !variant;
  const stock = hasVariants ? (variant?.stockQuantity ?? 0) : product.stockQuantity;
  const price = unitPrice(product, variant);
  const original = listPrice(product, variant);

  const available = (s: string | null, c: string | null) =>
    variants.some(
      (v) => (s == null || v.size === s) && (c == null || v.color === c) && v.stockQuantity > 0,
    );

  function submit(buyNow: boolean) {
    setMessage(null);
    if (needsChoice) return setMessage({ kind: "error", text: "Vui lòng chọn size / màu" });
    const variantId = variant?.id ?? null;
    if (buyNow) {
      router.push(`/checkout?buyNow=${product.id}:${variantId ?? 0}:${qty}`);
      return;
    }
    start(async () => {
      const res = await addToCartAction(product.id, variantId, qty);
      if (res.ok) setMessage({ kind: "success", text: "Đã thêm vào giỏ hàng" });
      else if (res.error === "Chưa đăng nhập") router.push(`/login?next=${encodeURIComponent(location.pathname)}`);
      else setMessage({ kind: "error", text: res.error });
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-baseline gap-3">
        <span className="text-2xl font-bold text-brand">{formatVnd(price)}</span>
        {original > price && <span className="text-zinc-400 line-through">{formatVnd(original)}</span>}
      </div>

      {colors.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium">Màu: <span className="font-normal text-zinc-600">{color ?? "chưa chọn"}</span></p>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c === color ? null : c)}
                data-soldout={!available(size, c) || undefined}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-sm data-soldout:text-zinc-400 data-soldout:line-through",
                  c === color ? "border-brand bg-brand/10 text-brand" : "border-zinc-300 bg-white hover:border-zinc-500",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium">Size: <span className="font-normal text-zinc-600">{size ?? "chưa chọn"}</span></p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s === size ? null : s)}
                data-soldout={!available(s, color) || undefined}
                className={cn(
                  "min-w-12 rounded-md border px-3 py-1.5 text-sm data-soldout:text-zinc-400 data-soldout:line-through",
                  s === size ? "border-brand bg-brand/10 text-brand" : "border-zinc-300 bg-white hover:border-zinc-500",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="flex h-10 items-center rounded-md border border-zinc-300 bg-white">
          <button type="button" className="px-3" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Giảm">−</button>
          <span className="w-10 text-center text-sm">{qty}</span>
          <button type="button" className="px-3" onClick={() => setQty((q) => Math.min(Math.max(stock, 1), q + 1))} aria-label="Tăng">+</button>
        </div>
        <span className="text-sm text-zinc-500">
          {needsChoice ? "Chọn phân loại để xem tồn kho" : stock > 0 ? `Còn ${stock} sản phẩm` : "Hết hàng"}
        </span>
      </div>

      {message && <Alert kind={message.kind}>{message.text}</Alert>}

      {!needsChoice && stock < 1 && <BackInStock productId={product.id} variantId={variant?.id ?? null} />}

      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" disabled={pending || (!needsChoice && stock < 1)} onClick={() => submit(false)}>
          {pending ? "Đang thêm…" : "Thêm vào giỏ"}
        </Button>
        <Button className="flex-1" disabled={!needsChoice && stock < 1} onClick={() => submit(true)}>
          Mua ngay
        </Button>
        <WishlistButton productId={product.id} className="size-10 border border-zinc-300" />
      </div>
    </div>
  );
}
