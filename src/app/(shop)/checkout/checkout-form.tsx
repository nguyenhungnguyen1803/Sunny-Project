"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AddressForm } from "@/components/address-form";
import { Alert, Button, Card, Input, Textarea, cn } from "@/components/ui";
import { formatVnd, PAYMENT_METHOD_LABEL } from "@/lib/format";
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

export function CheckoutForm(props: {
  source: { cartItemIds?: number[]; buyNow?: { productId: number; productVariantId: number | null; quantity: number } };
  lines: Line[];
  addresses: Address[];
  subtotal: number;
  shippingFee: number;
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const { addresses } = props;
  const [addressId, setAddressId] = useState<number | null>(
    addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? null,
  );
  const [adding, setAdding] = useState(addresses.length === 0);
  const [payment, setPayment] = useState<"COD" | "INTERNET_BANKING">("COD");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [code, setCode] = useState("");
  const [voucher, setVoucher] = useState<{ code: string; discount: number; description: string | null } | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [checking, startCheck] = useTransition();
  const discount = voucher?.discount ?? 0;

  function applyVoucher() {
    startCheck(async () => {
      setVoucherError(null);
      const res = await previewVoucherAction(code, props.subtotal);
      if (res.ok) setVoucher(res.data);
      else {
        setVoucher(null);
        setVoucherError(res.error);
      }
    });
  }

  function place() {
    if (!addressId) return setError("Vui lòng chọn hoặc thêm địa chỉ giao hàng");
    start(async () => {
      setError(null);
      const res = await placeOrderAction({
        ...props.source,
        addressId,
        note,
        paymentMethod: payment,
        voucherCode: voucher?.code,
      });
      if (res.ok) router.replace(`/checkout/success?order=${res.data.orderNumber}`);
      else setError(res.error);
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-6">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Địa chỉ giao hàng</h2>
            {!adding && <Button variant="ghost" onClick={() => setAdding(true)}>+ Thêm địa chỉ</Button>}
          </div>
          {adding ? (
            <AddressForm
              defaultName={props.defaultName}
              defaultPhone={props.defaultPhone}
              onSaved={(id) => {
                setAddressId(id);
                setAdding(false);
              }}
              onCancel={addresses.length ? () => setAdding(false) : undefined}
            />
          ) : (
            <div className="flex flex-col gap-2">
              {addresses.map((a) => (
                <label
                  key={a.id}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-md border p-3 text-sm",
                    a.id === addressId ? "border-brand bg-brand/5" : "border-zinc-200",
                  )}
                >
                  <input type="radio" name="address" checked={a.id === addressId} onChange={() => setAddressId(a.id)} />
                  <span>
                    <span className="font-medium">{a.recipientName}</span> · {a.phone}
                    {a.isDefault && <span className="ml-2 text-xs text-brand">Mặc định</span>}
                    <br />
                    <span className="text-zinc-600">
                      {[a.addressLine1, a.addressLine2, a.state, a.city].filter(Boolean).join(", ")}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Phương thức thanh toán</h2>
          <div className="flex flex-col gap-2">
            {(["COD", "INTERNET_BANKING"] as const).map((m) => (
              <label key={m} className={cn("flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm", m === payment ? "border-brand bg-brand/5" : "border-zinc-200")}>
                <input type="radio" name="payment" checked={m === payment} onChange={() => setPayment(m)} />
                {PAYMENT_METHOD_LABEL[m]}
              </label>
            ))}
          </div>
          {payment === "INTERNET_BANKING" && (
            <p className="mt-3 text-xs text-zinc-500">Thông tin chuyển khoản sẽ hiện sau khi đặt hàng. Shop xác nhận khi nhận được tiền.</p>
          )}
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Ghi chú</h2>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder="Ví dụ: giao giờ hành chính" />
        </Card>
      </div>

      <Card className="h-fit lg:sticky lg:top-24">
        <h2 className="mb-4 font-semibold">Đơn hàng ({props.lines.length})</h2>
        <ul className="mb-4 flex flex-col gap-3">
          {props.lines.map((l, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <div className="relative size-14 shrink-0 overflow-hidden rounded bg-zinc-100">
                {l.imageUrl && <Image src={l.imageUrl} alt="" fill sizes="56px" className="object-cover" />}
              </div>
              <div className="flex-1">
                <p className="line-clamp-2">{l.name}</p>
                <p className="text-xs text-zinc-500">{[l.color, l.size].filter(Boolean).join(" / ")} × {l.quantity}</p>
              </div>
              <span>{formatVnd(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mb-4 border-t border-zinc-200 pt-3">
          {voucher ? (
            <div className="flex items-center justify-between rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
              <span>
                <strong className="font-mono">{voucher.code}</strong> −{formatVnd(voucher.discount)}
                {voucher.description && <span className="block text-xs">{voucher.description}</span>}
              </span>
              <button type="button" className="text-xs underline" onClick={() => { setVoucher(null); setCode(""); }}>Bỏ</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Mã giảm giá"
                className="h-9 font-mono"
                onKeyDown={(e) => e.key === "Enter" && code && applyVoucher()}
              />
              <Button type="button" variant="secondary" className="h-9" disabled={!code || checking} onClick={applyVoucher}>
                {checking ? "…" : "Áp dụng"}
              </Button>
            </div>
          )}
          {voucherError && <p className="mt-1 text-xs text-red-600">{voucherError}</p>}
        </div>
        <dl className="flex flex-col gap-2 border-t border-zinc-200 pt-3 text-sm">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{formatVnd(props.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Phí vận chuyển</dt><dd>{props.shippingFee ? formatVnd(props.shippingFee) : "Miễn phí"}</dd></div>
          {discount > 0 && <div className="flex justify-between text-green-700"><dt>Giảm giá</dt><dd>−{formatVnd(discount)}</dd></div>}
          <div className="mt-1 flex justify-between text-base font-semibold">
            <dt>Tổng thanh toán</dt><dd className="text-brand">{formatVnd(props.subtotal + props.shippingFee - discount)}</dd>
          </div>
        </dl>
        {error && <div className="mt-4"><Alert>{error}</Alert></div>}
        <Button className="mt-5 w-full" disabled={pending || adding} onClick={place}>
          {pending ? "Đang đặt hàng…" : "Đặt hàng"}
        </Button>
      </Card>
    </div>
  );
}
