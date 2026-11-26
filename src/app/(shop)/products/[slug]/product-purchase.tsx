"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Price } from "@/components/price";
import { Swatch } from "@/components/swatch";
import { WishlistButton } from "@/components/wishlist-button";
import { announceAddedToCart } from "@/lib/cart-notice";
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
type Product = { id: number; name: string; image: string | null; price: number; salePrice: number | null; stockQuantity: number };

const uniq = (xs: (string | null)[]) => [...new Set(xs.filter((x): x is string => !!x))];
const legend = "mb-2.5 text-[13px] tracking-[0.04em] text-ink/75";
const option = (on: boolean) =>
  `border px-5 py-2.5 text-[13px] tracking-[0.04em] transition ${on ? "border-brand bg-brand text-white" : "border-ink/25 hover:border-ink"}`;

/** "Báo tôi khi có hàng" (Sunny: StockNotificationController). */
function BackInStock({ productId, variantId }: { productId: number; variantId: number | null }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (done) return <p className="border border-line px-4 py-3 text-[13px]">✓ Shop sẽ email cho bạn ngay khi có hàng.</p>;
  return (
    <form
      className="space-y-3 bg-muted p-5"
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
      <p className="text-[13px] tracking-[0.04em]">Hết hàng. Nhận email khi có hàng trở lại:</p>
      <div className="flex gap-2">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email của bạn" aria-label="Email"
          className="h-11 w-full border border-ink/25 bg-surface px-4 text-[14px] outline-none focus:border-ink" />
        <button type="submit" disabled={pending} className="shrink-0 border border-ink px-5 text-[13px] tracking-[0.06em] hover:border-brand hover:bg-brand hover:text-white disabled:opacity-40">
          Báo tôi
        </button>
      </div>
      {error && <p className="text-[12px] text-warn">{error}</p>}
    </form>
  );
}

export function ProductPurchase({ product, variants }: { product: Product; variants: Variant[] }) {
  const router = useRouter();
  const colors = useMemo(() => uniq(variants.map((v) => v.color)), [variants]);
  const [color, setColor] = useState<string | null>(colors[0] ?? null);
  const sizes = useMemo(() => uniq(variants.filter((v) => !color || v.color === color).map((v) => v.size)), [variants, color]);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const hasVariants = variants.length > 0;
  const variant = hasVariants
    ? variants.find((v) => (!colors.length || v.color === color) && (!sizes.length || v.size === size)) ?? null
    : null;
  const needSize = hasVariants && sizes.length > 0 && !size;
  const stock = hasVariants ? (variant?.stockQuantity ?? 0) : product.stockQuantity;
  const allOut = hasVariants ? variants.every((v) => v.stockQuantity <= 0) : product.stockQuantity <= 0;
  const soldOut = !needSize && stock <= 0;
  const maxQty = Math.max(1, Math.min(stock || 20, 20));
  const stockOf = (s: string) => variants.find((v) => v.size === s && (!color || v.color === color))?.stockQuantity ?? 0;

  function add(buyNow: boolean) {
    setError(null);
    if (needSize || (hasVariants && !variant)) return setError("Vui lòng chọn kích cỡ");
    const variantId = variant?.id ?? null;
    const quantity = Math.min(qty, maxQty);
    if (buyNow) {
      router.push(`/checkout?buyNow=${product.id}:${variantId ?? 0}:${quantity}`);
      return;
    }
    start(async () => {
      const res = await addToCartAction(product.id, variantId, quantity);
      if (res.ok) {
        announceAddedToCart({ name: product.name, image: product.image, color: variant?.color ?? null, size: variant?.size ?? null });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (res.error === "Chưa đăng nhập") {
        router.push(`/login?next=${encodeURIComponent(location.pathname)}`);
      } else setError(res.error);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <Price price={unitPrice(product, variant)} compareAt={listPrice(product, variant)} large />
        <p className="mt-1 text-[12px] text-ink-soft">Phí ship tính ở bước đặt hàng.</p>
      </div>

      {colors.length > 0 && (
        <fieldset>
          <legend className={legend}>Màu sắc: <span className="text-ink">{color}</span></legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button key={c} type="button" onClick={() => { setColor(c); setSize(null); }} className={`flex items-center gap-2 ${option(c === color)}`}>
                <Swatch color={c} size={12} />
                {c}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className={legend}>Kích cỡ</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const out = stockOf(s) <= 0;
              return (
                <button key={s} type="button" onClick={() => setSize(s)} aria-label={out ? `${s} (hết hàng)` : s}
                  className={`min-w-[3.25rem] ${option(s === size)} ${out && s !== size ? "border-dashed text-ink/35 line-through" : ""}`}>
                  {s}
                </button>
              );
            })}
          </div>
          {variant && size && variant.stockQuantity > 0 && variant.stockQuantity <= 3 && (
            <p className="mt-3 text-[13px] text-warn">Chỉ còn {variant.stockQuantity} sản phẩm</p>
          )}
        </fieldset>
      )}

      {soldOut ? (
        <BackInStock productId={product.id} variantId={variant?.id ?? null} />
      ) : (
        <>
          <div>
            <p className={legend}>Số lượng</p>
            <div className="inline-flex h-12 items-center border border-ink/25">
              <button type="button" aria-label="Giảm" className="h-full w-11" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span className="w-8 text-center text-[14px]">{qty}</span>
              <button type="button" aria-label="Tăng" className="h-full w-11" onClick={() => setQty((q) => Math.min(maxQty, q + 1))}>+</button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2">
              <button type="button" onClick={() => add(false)} disabled={pending || allOut}
                className="h-12 flex-1 border border-ink bg-surface text-[14px] tracking-[0.08em] transition hover:outline hover:outline-1 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:outline-none">
                {allOut ? "Hết hàng" : needSize ? "Chọn kích cỡ" : pending ? "Đang thêm..." : "Thêm vào giỏ"}
              </button>
              <WishlistButton productId={product.id} className="size-12 border border-ink/25 hover:border-ink" />
            </div>
            <button type="button" onClick={() => add(true)} disabled={allOut}
              className="h-12 w-full bg-brand text-[14px] tracking-[0.08em] text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-40">
              Mua ngay
            </button>
          </div>
        </>
      )}

      {error && <p className="border border-warn/30 px-4 py-3 text-[13px] text-warn">{error}</p>}
    </div>
  );
}
