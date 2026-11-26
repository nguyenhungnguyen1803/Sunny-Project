"use client";
import { useEffect, useState, useTransition } from "react";
import { saveAddressAction } from "@/app/(shop)/actions";
import { Combobox } from "@/components/combobox";
import { Alert, Button, Field, Input } from "@/components/ui";
import { canonical, loadDivisions, type Division } from "@/lib/vn-divisions";
import type { Address } from "@/services/address";

/**
 * Địa chỉ theo đơn vị hành chính sau sáp nhập (2 cấp): Tỉnh/Thành phố → Phường/Xã.
 * Cột `state` (quận/huyện cũ) không còn dùng: lưu lại sẽ để trống.
 */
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
  const [divisions, setDivisions] = useState<Division[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [province, setProvince] = useState(address?.city ?? "");
  const [ward, setWard] = useState(address?.addressLine2 ?? "");

  useEffect(() => {
    let alive = true;
    loadDivisions()
      .then((d) => {
        if (!alive) return;
        setDivisions(d);
        // Địa chỉ cũ ghi "Hà Nội" → chuẩn hoá thành "Thành phố Hà Nội" nếu khớp.
        const p = canonical(address?.city ?? "", d.map((x) => x.name));
        if (!p) return;
        setProvince(p);
        const w = canonical(address?.addressLine2 ?? "", d.find((x) => x.name === p)?.wards ?? []);
        if (w) setWard(w);
      })
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, [address?.city, address?.addressLine2]);

  const provinceNames = divisions?.map((d) => d.name) ?? [];
  const wardNames = divisions?.find((d) => d.name === province)?.wards ?? [];
  const loading = !divisions && !loadError;

  function changeProvince(p: string) {
    if (p !== province) setWard("");
    setProvince(p);
  }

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
          addressLine2: ward,
          state: "",
          city: province,
          isDefault: form.get("isDefault") === "on",
        },
        address?.id,
      );
      if (!res.ok) setError(res.error);
      else onSaved?.(res.data);
    });
  }

  return (
    <form action={submit} className="grid gap-4 sm:grid-cols-2">
      {error && <div className="sm:col-span-2"><Alert>{error}</Alert></div>}
      {loadError && (
        <div className="sm:col-span-2">
          <Alert kind="info">Không tải được danh sách tỉnh/thành. Bạn vẫn có thể tự nhập địa chỉ.</Alert>
        </div>
      )}
      <Field label="Họ tên người nhận">
        <Input name="recipientName" defaultValue={address?.recipientName ?? defaultName} autoComplete="name" required />
      </Field>
      <Field label="Số điện thoại">
        <Input name="phone" type="tel" inputMode="tel" defaultValue={address?.phone ?? defaultPhone} autoComplete="tel" required />
      </Field>
      <Field label="Tỉnh / Thành phố">
        <Combobox
          name="city"
          value={province}
          onChange={changeProvince}
          options={provinceNames}
          loading={loading}
          placeholder="Chọn tỉnh / thành phố"
          required
        />
      </Field>
      <Field label="Phường / Xã" hint={!province ? "Chọn tỉnh / thành phố trước" : undefined}>
        <Combobox
          name="addressLine2"
          value={ward}
          onChange={setWard}
          options={wardNames}
          loading={loading}
          disabled={!province && !loadError}
          placeholder={province ? "Chọn phường / xã" : "—"}
          required={!loadError}
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Số nhà, tên đường">
          <Input name="addressLine1" defaultValue={address?.addressLine1} placeholder="VD: 12 Nguyễn Trãi" autoComplete="address-line1" required />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Nhãn (tuỳ chọn)">
          <Input name="label" placeholder="Nhà riêng, Công ty…" defaultValue={address?.label ?? ""} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="isDefault" defaultChecked={address?.isDefault} className="accent-[var(--brand)]" /> Đặt làm địa chỉ mặc định
      </label>
      <div className="flex justify-end gap-2 border-t border-line pt-4 sm:col-span-2">
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Huỷ</Button>}
        <Button type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Lưu địa chỉ"}</Button>
      </div>
    </form>
  );
}
