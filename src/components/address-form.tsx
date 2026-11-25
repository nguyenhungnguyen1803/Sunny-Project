"use client";
import { useState, useTransition } from "react";
import { saveAddressAction } from "@/app/(shop)/actions";
import { Alert, Button, Field, Input } from "@/components/ui";
import type { Address } from "@/services/address";

export function AddressForm({
  address,
  defaultName = "",
  defaultPhone = "",
  onSaved,
  onCancel,
}: {
  address?: Address;
  defaultName?: string;
  defaultPhone?: string;
  onSaved?: (id: number) => void;
  onCancel?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(form: FormData) {
    const get = (k: string) => String(form.get(k) ?? "");
    start(async () => {
      setError(null);
      const res = await saveAddressAction(
        {
          label: get("label"),
          recipientName: get("recipientName"),
          phone: get("phone"),
          addressLine1: get("addressLine1"),
          addressLine2: get("addressLine2"),
          state: get("state"),
          city: get("city"),
          isDefault: form.get("isDefault") === "on",
        },
        address?.id,
      );
      if (!res.ok) setError(res.error);
      else onSaved?.(res.data);
    });
  }

  return (
    <form action={submit} className="grid gap-3 sm:grid-cols-2">
      {error && <div className="sm:col-span-2"><Alert>{error}</Alert></div>}
      <Field label="Họ tên người nhận">
        <Input name="recipientName" defaultValue={address?.recipientName ?? defaultName} required />
      </Field>
      <Field label="Số điện thoại">
        <Input name="phone" type="tel" defaultValue={address?.phone ?? defaultPhone} required />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Số nhà, tên đường">
          <Input name="addressLine1" defaultValue={address?.addressLine1} required />
        </Field>
      </div>
      <Field label="Phường / Xã">
        <Input name="addressLine2" defaultValue={address?.addressLine2 ?? ""} />
      </Field>
      <Field label="Quận / Huyện">
        <Input name="state" defaultValue={address?.state ?? ""} />
      </Field>
      <Field label="Tỉnh / Thành phố">
        <Input name="city" defaultValue={address?.city} required />
      </Field>
      <Field label="Nhãn (tuỳ chọn)">
        <Input name="label" placeholder="Nhà riêng, Công ty…" defaultValue={address?.label ?? ""} />
      </Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="isDefault" defaultChecked={address?.isDefault} /> Đặt làm địa chỉ mặc định
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Lưu địa chỉ"}</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Huỷ</Button>}
      </div>
    </form>
  );
}
