"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Alert, Button, Card } from "@/components/ui";
import { formatVnd } from "@/lib/format";
import type { CartLine } from "@/services/cart";
import type { ShippingConfig } from "@/services/config";
import { removeFromCartAction, updateCartQuantityAction } from "../actions";

export function CartView({ lines, shipping }: { lines: CartLine[]; shipping: ShippingConfig }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<number>>(
    () => new Set(lines.filter((l) => l.stockQuantity >= l.quantity).map((l) => l.id)),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!lines.length) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-zinc-600">Giỏ hàng đang trống.</p>
        <Link href="/products" className="text-brand hover:underline">Tiếp tục mua sắm →</Link>
      </div>
    );
  }

  const chosen = lines.filter((l) => selected.has(l.id));
  const subtotal = chosen.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const fee = chosen.length && !(shipping.freeShippingEnabled && subtotal >= shipping.freeThreshold) ? shipping.defaultFee : 0;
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
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-3">
        {error && <Alert>{error}</Alert>}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={selected.size === lines.length}
            onChange={(e) => setSelected(e.target.checked ? new Set(lines.map((l) => l.id)) : new Set())}
          />
          Chọn tất cả ({lines.length})
        </label>
        {lines.map((l) => {
          const outOfStock = l.stockQuantity < l.quantity;
          return (
            <Card key={l.id} className="flex gap-4 p-3">
              <input type="checkbox" className="self-center" checked={selected.has(l.id)} onChange={() => toggle(l.id)} aria-label={`Chọn ${l.name}`} />
              <Link href={`/products/${l.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-md bg-zinc-100">
                {l.imageUrl && <Image src={l.imageUrl} alt={l.name} fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="flex flex-1 flex-col gap-1">
                <Link href={`/products/${l.slug}`} className="font-medium hover:text-brand">{l.name}</Link>
                {(l.size || l.color) && (
                  <p className="text-sm text-zinc-500">{[l.color, l.size].filter(Boolean).join(" / ")}</p>
                )}
                <div className="flex items-baseline gap-2 text-sm">
                  <span className="font-semibold">{formatVnd(l.unitPrice)}</span>
                  {l.originalPrice > l.unitPrice && <span className="text-zinc-400 line-through">{formatVnd(l.originalPrice)}</span>}
                </div>
                {outOfStock && <p className="text-xs text-red-600">Chỉ còn {l.stockQuantity} sản phẩm</p>}
                <div className="mt-auto flex items-center gap-4">
                  <div className="flex h-8 items-center rounded-md border border-zinc-300 bg-white text-sm">
                    <button className="px-2.5 disabled:opacity-40" disabled={pending || l.quantity <= 1} onClick={() => run(() => updateCartQuantityAction(l.id, l.quantity - 1))} aria-label="Giảm">−</button>
                    <span className="w-8 text-center">{l.quantity}</span>
                    <button className="px-2.5 disabled:opacity-40" disabled={pending || l.quantity >= l.stockQuantity} onClick={() => run(() => updateCartQuantityAction(l.id, l.quantity + 1))} aria-label="Tăng">+</button>
                  </div>
                  <button className="text-sm text-zinc-500 hover:text-red-600" disabled={pending} onClick={() => run(() => removeFromCartAction([l.id]))}>
                    Xoá
                  </button>
                </div>
              </div>
              <div className="text-right font-semibold">{formatVnd(l.unitPrice * l.quantity)}</div>
            </Card>
          );
        })}
      </div>

      <Card className="h-fit lg:sticky lg:top-24">
        <h2 className="mb-4 font-semibold">Tóm tắt</h2>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><dt>Tạm tính ({chosen.length})</dt><dd>{formatVnd(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Phí vận chuyển</dt><dd>{fee ? formatVnd(fee) : "Miễn phí"}</dd></div>
          <div className="mt-2 flex justify-between border-t border-zinc-200 pt-3 text-base font-semibold">
            <dt>Tổng</dt><dd className="text-brand">{formatVnd(subtotal + fee)}</dd>
          </div>
        </dl>
        {toFree > 0 && chosen.length > 0 && (
          <p className="mt-3 text-xs text-zinc-500">Mua thêm {formatVnd(toFree)} để được miễn phí vận chuyển.</p>
        )}
        <Button
          className="mt-5 w-full"
          disabled={!chosen.length || chosen.some((l) => l.stockQuantity < l.quantity)}
          onClick={() => router.push(`/checkout?items=${chosen.map((l) => l.id).join(",")}`)}
        >
          Đặt hàng
        </Button>
      </Card>
    </div>
  );
}
