"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AddressForm } from "@/components/address-form";
import { Modal } from "@/components/modal";
import { ProductImage } from "@/components/product-image";
import { formatVnd } from "@/lib/format";
import type { Address } from "@/services/address";
import { placeOrderAction, previewVoucherAction } from "../actions";

type Line = {
  name: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unitPrice: number;
  imageUrl: string | null;
};

const fieldCls = "w-full border border-ink/25 bg-surface px-4 py-3 text-[14px] outline-none focus:border-ink";
const choiceCls = "flex cursor-pointer items-start gap-3 border border-ink/25 bg-surface px-4 py-3 text-[14px] accent-ink has-[:checked]:border-ink";

export function CheckoutForm(props: {
  source: { cartItemIds?: number[]; buyNow?: { productId: number; productVariantId: number | null; quantity: number } };
  lines: Line[];
  addresses: Address[];
  subtotal: number;
  shippingFee: number;
  freeThreshold: number | null;
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const { addresses } = props;
  const [addressId, setAddressId] = useState<number | null>(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? null);
  const [adding, setAdding] = useState(false);
  const [payment, setPayment] = useState<"COD" | "INTERNET_BANKING">("COD");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [code, setCode] = useState("");
  const [voucher, setVoucher] = useState<{ code: string; discount: number; description: string | null } | null>(null);
  const [voucherMsg, setVoucherMsg] = useState<string | null>(null);
  const [checking, startCheck] = useTransition();
  const discount = voucher?.discount ?? 0;
  const total = props.subtotal + props.shippingFee - discount;

  function applyVoucher() {
    if (!code.trim()) return;
    startCheck(async () => {
      setVoucherMsg(null);
      const res = await previewVoucherAction(code, props.subtotal);
      if (res.ok) {
        setVoucher(res.data);
        setCode("");
      } else {
        setVoucher(null);
        setVoucherMsg(res.error);
      }
    });
  }

  function place() {
    if (!addressId) return setError("Vui lòng chọn hoặc thêm địa chỉ giao hàng");
    start(async () => {
      setError(null);
      const res = await placeOrderAction({ ...props.source, addressId, note, paymentMethod: payment, voucherCode: voucher?.code });
      if (res.ok) router.replace(`/checkout/success?order=${res.data.orderNumber}`);
      else setError(res.error);
    });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-16">
      <div className="space-y-10">
        {/* Shipping address */}
        <section>
          <div className="flex items-end justify-between border-b border-line pb-3">
            <h2 className="text-[18px] tracking-[0.04em]">Địa chỉ giao hàng</h2>
            {addresses.length > 0 && (
              <button type="button" onClick={() => setAdding(true)} className="text-[13px] underline underline-offset-4">+ Thêm địa chỉ</button>
            )}
          </div>
          <div className="mt-5">
            {addresses.length === 0 ? (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex w-full items-center justify-center border border-dashed border-ink/30 px-4 py-8 text-[14px] text-ink/75 hover:border-brand hover:text-brand"
              >
                + Thêm địa chỉ giao hàng
              </button>
            ) : (
              <div className="space-y-2">
                {addresses.map((a) => (
                  <label key={a.id} className={choiceCls}>
                    <input type="radio" name="address" className="mt-1" checked={a.id === addressId} onChange={() => setAddressId(a.id)} />
                    <span>
                      <span>{a.recipientName}</span> · {a.phone}
                      {a.isDefault && <span className="ml-2 text-[11px] uppercase tracking-[0.16em] text-ink-soft">Mặc định</span>}
                      <span className="mt-0.5 block text-[13px] text-ink/75">{[a.addressLine1, a.addressLine2, a.state, a.city].filter(Boolean).join(", ")}</span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <Modal open={adding} onClose={() => setAdding(false)} title="Thêm địa chỉ giao hàng">
            <AddressForm
              defaultName={props.defaultName}
              defaultPhone={props.defaultPhone}
              onSaved={(id) => {
                setAddressId(id);
                setAdding(false);
              }}
              onCancel={() => setAdding(false)}
            />
          </Modal>
        </section>

        {/* Payment */}
        <section>
          <h2 className="border-b border-line pb-3 text-[18px] tracking-[0.04em]">Thanh toán</h2>
          <fieldset className="mt-5 space-y-2">
            <legend className="sr-only">Phương thức thanh toán</legend>
            <label className={choiceCls}>
              <input type="radio" name="payment" className="mt-1" checked={payment === "COD"} onChange={() => setPayment("COD")} />
              Thanh toán khi nhận hàng (COD)
            </label>
            <label className={choiceCls}>
              <input type="radio" name="payment" className="mt-1" checked={payment === "INTERNET_BANKING"} onChange={() => setPayment("INTERNET_BANKING")} />
              <span>
                Chuyển khoản (quét mã QR)
                <span className="mt-0.5 block text-[13px] text-ink/75">Mã QR hiện sau khi đặt hàng. Shop xác nhận khi nhận được tiền.</span>
              </span>
            </label>
          </fieldset>
        </section>

        {/* Note */}
        <section>
          <h2 className="border-b border-line pb-3 text-[18px] tracking-[0.04em]">Ghi chú</h2>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={3}
            placeholder="Ghi chú cho shop (không bắt buộc), ví dụ: giao giờ hành chính" className={`${fieldCls} mt-5`} />
        </section>
      </div>

      {/* Summary panel */}
      <aside className="h-fit space-y-5 bg-muted p-6 lg:sticky lg:top-28 lg:p-8">
        <h2 className="text-[18px] tracking-[0.04em]">Đơn hàng ({props.lines.reduce((n, l) => n + l.quantity, 0)})</h2>
        <ul className="space-y-4">
          {props.lines.map((l, i) => (
            <li key={i} className="flex gap-4 text-[13px]">
              <div className="w-14 shrink-0"><ProductImage src={l.imageUrl} alt={l.name} sizes="56px" tone={l.color ?? undefined} /></div>
              <div className="flex-1">
                <p className="text-[14px]">{l.name}</p>
                <p className="mt-0.5 text-ink-soft">{[l.color, l.size && `Size ${l.size}`].filter(Boolean).join(" · ")} × {l.quantity}</p>
              </div>
              <span className="tracking-[0.06em]">{formatVnd(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-ink/15 pt-4">
          <p className="text-[14px]">Mã giảm giá</p>
          {voucher ? (
            <div className="flex items-center justify-between gap-3 border border-ink bg-surface px-4 py-3 text-[14px]">
              <span>
                <span className="tracking-[0.12em]">{voucher.code}</span>
                {voucher.description && <span className="block text-xs text-ink-soft">{voucher.description}</span>}
              </span>
              <button type="button" className="text-xs underline underline-offset-2" onClick={() => setVoucher(null)}>Bỏ mã</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyVoucher();
                  }
                }}
                placeholder="Nhập mã"
                maxLength={50}
                aria-label="Mã giảm giá"
                className={`${fieldCls} uppercase tracking-[0.12em]`}
              />
              <button type="button" onClick={applyVoucher} disabled={checking || !code.trim()}
                className="shrink-0 border border-ink px-5 text-[13px] tracking-[0.06em] hover:border-brand hover:bg-brand hover:text-white disabled:opacity-40">
                {checking ? "..." : "Áp dụng"}
              </button>
            </div>
          )}
          {voucherMsg && <p className="text-xs text-warn">{voucherMsg}</p>}
        </div>

        <dl className="space-y-1.5 border-t border-ink/15 pt-4 text-[14px]">
          <div className="flex justify-between"><dt className="text-ink-soft">Tạm tính</dt><dd>{formatVnd(props.subtotal)}</dd></div>
          {discount > 0 && (
            <div className="flex justify-between"><dt className="text-ink-soft">Giảm giá ({voucher?.code})</dt><dd>−{formatVnd(discount)}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-ink-soft">Phí ship</dt><dd>{props.shippingFee === 0 ? "Miễn phí" : formatVnd(props.shippingFee)}</dd></div>
          {props.shippingFee > 0 && props.freeThreshold != null && (
            <p className="text-xs text-ink-soft">Miễn phí ship cho đơn từ {formatVnd(props.freeThreshold)}</p>
          )}
          <div className="flex justify-between pt-2 text-[16px] tracking-[0.04em]"><dt>Tổng cộng</dt><dd>{formatVnd(total)}</dd></div>
        </dl>

        {error && <p className="border border-warn/30 bg-surface px-4 py-3 text-[13px] text-warn">{error}</p>}

        <button type="button" onClick={place} disabled={pending || adding}
          className="h-12 w-full bg-brand text-[14px] tracking-[0.08em] text-white hover:bg-brand/90 disabled:opacity-50">
          {pending ? "Đang gửi đơn..." : "Đặt hàng"}
        </button>
      </aside>
    </div>
  );
}
