"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Alert, Badge, Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { formatDateTime, formatVnd } from "@/lib/format";
import type { Voucher, VoucherState } from "@/services/voucher";
import { deleteVoucherAction, saveVoucherAction, toggleVoucherAction } from "../actions";

/** yyyy-MM-ddTHH:mm in the browser's local time, for <input type="datetime-local">. */
function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const STATE: Record<VoucherState, { label: string; cls: string }> = {
  OFF: { label: "Tắt", cls: "bg-zinc-200 text-zinc-600" },
  UPCOMING: { label: "Sắp diễn ra", cls: "bg-blue-100 text-blue-800" },
  EXPIRED: { label: "Hết hạn", cls: "bg-zinc-200 text-zinc-600" },
  USED_UP: { label: "Hết lượt", cls: "bg-amber-100 text-amber-800" },
  RUNNING: { label: "Đang chạy", cls: "bg-green-100 text-green-800" },
};

export function VoucherManager({ vouchers }: { vouchers: (Voucher & { state: VoucherState })[] }) {
  const [editing, setEditing] = useState<Voucher | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const current = editing === "new" ? null : editing;
  const [type, setType] = useState<"PERCENTAGE" | "FIXED_AMOUNT">("PERCENTAGE");

  function open(v: Voucher | "new") {
    setError(null);
    setEditing(v);
    setType(v === "new" ? "PERCENTAGE" : v.discountType);
  }

  function submit(form: FormData) {
    const get = (k: string) => String(form.get(k) ?? "");
    start(async () => {
      setError(null);
      const res = await saveVoucherAction(
        {
          code: get("code"),
          description: get("description"),
          discountType: type,
          discountValue: get("discountValue"),
          minOrderAmount: get("minOrderAmount") || 0,
          maxDiscountAmount: get("maxDiscountAmount"),
          startDate: new Date(get("startDate")).toISOString(),
          endDate: new Date(get("endDate")).toISOString(),
          usageLimit: get("usageLimit"),
          perUserLimit: get("perUserLimit"),
          isActive: form.get("isActive") === "on",
        },
        current?.id,
      );
      if (res.ok) setEditing(null);
      else setError(res.error);
    });
  }

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error ?? "Lỗi");
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <Card className="overflow-x-auto p-0">
        <div className="flex items-center justify-between p-4">
          <span className="text-sm text-zinc-500">{vouchers.length} voucher</span>
          <Button onClick={() => open("new")}>+ Tạo voucher</Button>
        </div>
        {error && !editing && <div className="px-4 pb-3"><Alert>{error}</Alert></div>}
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Mã</th>
              <th className="px-4 py-3">Giảm</th>
              <th className="px-4 py-3">Điều kiện</th>
              <th className="px-4 py-3">Thời gian</th>
              <th className="px-4 py-3 text-right">Đã dùng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th />
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {vouchers.map((v) => {
              const st = STATE[v.state];
              return (
                <tr key={v.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <span className="font-mono font-semibold">{v.code}</span>
                    {v.description && <p className="text-xs text-zinc-500">{v.description}</p>}
                  </td>
                  <td className="px-4 py-3">
                    {v.discountType === "PERCENTAGE" ? `${v.discountValue}%` : formatVnd(v.discountValue)}
                    {v.maxDiscountAmount != null && <p className="text-xs text-zinc-500">tối đa {formatVnd(v.maxDiscountAmount)}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-600">
                    {v.minOrderAmount > 0 ? `Đơn từ ${formatVnd(v.minOrderAmount)}` : "Mọi đơn"}
                    <br />{v.perUserLimit} lượt / khách
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-600">{formatDateTime(v.startDate)}<br />→ {formatDateTime(v.endDate)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <Link href={`/admin/vouchers/${v.id}`} className="text-brand hover:underline">
                      {v.usageCount}{v.usageLimit != null && ` / ${v.usageLimit}`}
                    </Link>
                  </td>
                  <td className="px-4 py-3"><Badge className={st.cls}>{st.label}</Badge></td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Button variant="ghost" className="h-8" onClick={() => open(v)}>Sửa</Button>
                    <Button variant="ghost" className="h-8" disabled={pending} onClick={() => act(() => toggleVoucherAction(v.id))}>{v.isActive ? "Tắt" : "Bật"}</Button>
                    <Button variant="ghost" className="h-8 text-red-600" disabled={pending} onClick={() => confirm(`Xoá voucher ${v.code}?`) && act(() => deleteVoucherAction(v.id))}>Xoá</Button>
                  </td>
                </tr>
              );
            })}
            {!vouchers.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-zinc-500">Chưa có voucher.</td></tr>}
          </tbody>
        </table>
      </Card>

      {editing && (
        <Card className="h-fit">
          <h2 className="mb-4 font-semibold">{current ? `Sửa ${current.code}` : "Voucher mới"}</h2>
          <form key={current?.id ?? "new"} action={submit} className="flex flex-col gap-3">
            {error && <Alert>{error}</Alert>}
            <Field label="Mã"><Input name="code" defaultValue={current?.code} className="font-mono uppercase" required /></Field>
            <Field label="Mô tả"><Textarea name="description" defaultValue={current?.description ?? ""} className="min-h-16" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Loại giảm">
                <Select value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                  <option value="PERCENTAGE">Phần trăm (%)</option>
                  <option value="FIXED_AMOUNT">Số tiền (₫)</option>
                </Select>
              </Field>
              <Field label={type === "PERCENTAGE" ? "Giảm (%)" : "Giảm (₫)"}>
                <Input name="discountValue" type="number" min={1} max={type === "PERCENTAGE" ? 100 : undefined} defaultValue={current?.discountValue} required />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Đơn tối thiểu (₫)"><Input name="minOrderAmount" type="number" min={0} defaultValue={current?.minOrderAmount ?? 0} /></Field>
              {type === "PERCENTAGE" && (
                <Field label="Giảm tối đa (₫)"><Input name="maxDiscountAmount" type="number" min={0} defaultValue={current?.maxDiscountAmount ?? ""} placeholder="Không giới hạn" /></Field>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Bắt đầu"><Input name="startDate" type="datetime-local" defaultValue={toLocalInput(current ? new Date(current.startDate) : new Date())} required /></Field>
              <Field label="Kết thúc"><Input name="endDate" type="datetime-local" defaultValue={current ? toLocalInput(new Date(current.endDate)) : ""} required /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tổng lượt dùng"><Input name="usageLimit" type="number" min={1} defaultValue={current?.usageLimit ?? ""} placeholder="Không giới hạn" /></Field>
              <Field label="Lượt / khách"><Input name="perUserLimit" type="number" min={1} defaultValue={current?.perUserLimit ?? 1} /></Field>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={current?.isActive ?? true} /> Đang bật</label>
            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Lưu"}</Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Huỷ</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
