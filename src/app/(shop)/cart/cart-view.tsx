"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ProductImage } from "@/components/product-image";
import { formatVnd } from "@/lib/format";
import type { CartLine } from "@/services/cart";
import type { ShippingConfig } from "@/services/config";
import { removeFromCartAction, updateCartQuantityAction } from "../actions";

export function CartView({ lines, shipping }: { lines: CartLine[]; shipping: ShippingConfig }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<number>>(() => new Set(lines.filter((l) => l.stockQuantity >= l.quantity).map((l) => l.id)));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!lines.length) {
    return (
      <div className="px-5 py-20 text-center">
        <h1 className="text-[28px] tracking-[0.04em] lg:text-[34px]">Giỏ hàng của bạn đang trống</h1>
        <Link href="/products" className="mt-8 inline-flex h-12 items-center bg-brand px-10 text-[13px] tracking-[0.08em] text-white hover:bg-brand/90">
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  const chosen = lines.filter((l) => selected.has(l.id));
  const subtotal = chosen.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const free = shipping.freeShippingEnabled && subtotal >= shipping.freeThreshold;
  const ship = chosen.length && !free ? shipping.defaultFee : 0;
  const toFree = shipping.freeShippingEnabled ? shipping.freeThreshold - subtotal : 0;

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      setError(null);
      const res = await fn();
      if (!res.ok) setError(res.error ?? "Có lỗi xảy ra");
    });
  const toggle = (id: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="mx-auto grid w-full max-w-[1400px] gap-10 px-5 pb-16 pt-10 lg:grid-cols-[1fr_420px] lg:gap-16 lg:px-12 lg:pt-14">
      <section>
        <div className="flex items-end justify-between">
          <h1 className="text-[28px] tracking-[0.04em] lg:text-[34px]">Giỏ hàng</h1>
          <Link href="/products" className="text-[13px] underline underline-offset-4">Tiếp tục mua sắm</Link>
        </div>
        <label className="mt-6 flex items-center gap-3 text-[13px] text-ink/75 accent-ink">
          <input type="checkbox" checked={selected.size === lines.length} onChange={(e) => setSelected(e.target.checked ? new Set(lines.map((l) => l.id)) : new Set())} />
          Chọn tất cả ({lines.length})
        </label>
        {error && <p className="mt-4 border border-warn/30 px-4 py-3 text-[13px] text-warn">{error}</p>}
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {lines.map((l) => {
            const short = l.stockQuantity < l.quantity;
            return (
              <li key={l.id} className="flex gap-4 py-6 sm:gap-5">
                <input type="checkbox" className="mt-1 self-start accent-ink" checked={selected.has(l.id)} onChange={() => toggle(l.id)} aria-label={`Chọn ${l.name}`} />
                <Link href={`/products/${l.slug}`} className="w-24 shrink-0">
                  <ProductImage src={l.imageUrl} alt={l.name} sizes="96px" tone={l.color ?? undefined} />
                </Link>
                <div className="flex flex-1 flex-col justify-between gap-2">
                  <div>
                    <Link href={`/products/${l.slug}`} className="text-[15px] hover:underline hover:underline-offset-4">{l.name}</Link>
                    <p className="mt-1 text-[13px] text-ink-soft">{[l.color, l.size && `Size ${l.size}`].filter(Boolean).join(" · ")}</p>
                    {short && <p className="mt-1 text-[13px] text-warn">Chỉ còn {l.stockQuantity} sản phẩm</p>}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 items-center border border-ink/25">
                      <button type="button" aria-label="Giảm" className="px-3 py-1 disabled:opacity-30" disabled={pending || l.quantity <= 1}
                        onClick={() => run(() => updateCartQuantityAction(l.id, l.quantity - 1))}>−</button>
                      <span className="w-6 text-center text-sm">{l.quantity}</span>
                      <button type="button" aria-label="Tăng" className="px-3 py-1 disabled:opacity-30" disabled={pending || l.quantity >= l.stockQuantity}
                        onClick={() => run(() => updateCartQuantityAction(l.id, l.quantity + 1))}>+</button>
                    </div>
                    <div className="text-right">
                      <p className="text-[14px] tracking-[0.06em]">{formatVnd(l.unitPrice * l.quantity)}</p>
                      <button type="button" className="text-xs text-ink-soft underline underline-offset-2" disabled={pending}
                        onClick={() => run(() => removeFromCartAction([l.id]))}>Xóa</button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className="h-fit space-y-4 bg-muted p-6 lg:sticky lg:top-28 lg:p-8">
        <h2 className="text-[18px] tracking-[0.04em]">Tóm tắt đơn hàng</h2>
        <dl className="space-y-1.5 border-t border-ink/15 pt-4 text-[14px]">
          <div className="flex justify-between"><dt className="text-ink-soft">Tạm tính ({chosen.length})</dt><dd>{formatVnd(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-soft">Phí ship</dt><dd>{ship === 0 ? (chosen.length ? "Miễn phí" : "—") : formatVnd(ship)}</dd></div>
          {toFree > 0 && chosen.length > 0 && <p className="text-xs text-ink-soft">Mua thêm {formatVnd(toFree)} để được miễn phí ship</p>}
          <div className="flex justify-between pt-2 text-[16px] tracking-[0.04em]"><dt>Tổng cộng</dt><dd>{formatVnd(subtotal + ship)}</dd></div>
        </dl>
        <p className="text-xs text-ink-soft">Mã giảm giá nhập ở bước thanh toán.</p>
        <button
          type="button"
          disabled={!chosen.length || chosen.some((l) => l.stockQuantity < l.quantity)}
          onClick={() => router.push(`/checkout?items=${chosen.map((l) => l.id).join(",")}`)}
          className="h-12 w-full bg-brand text-[14px] tracking-[0.08em] text-white hover:bg-brand/90 disabled:opacity-50"
        >
          Thanh toán
        </button>
      </aside>
    </div>
  );
}
