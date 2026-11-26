"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Alert, Badge, Button, DataTable, EmptyRow, Field, IconButton, Input, SearchBox, Select, Td, Textarea, Tr, type Tone } from "@/components/admin-ui";
import { Icon } from "@/components/icons";
import { Modal } from "@/components/modal";
import { formatDateTime, formatVnd } from "@/lib/format";
import type { Voucher, VoucherState } from "@/services/voucher";
import { deleteVoucherAction, saveVoucherAction, toggleVoucherAction } from "../actions";

/** yyyy-MM-ddTHH:mm in the browser's local time, for <input type="datetime-local">. */
function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const STATE: Record<VoucherState, { label: string; tone: Tone }> = {
  RUNNING: { label: "Đang chạy", tone: "good" },
  UPCOMING: { label: "Sắp diễn ra", tone: "info" },
  USED_UP: { label: "Hết lượt", tone: "amber" },
  EXPIRED: { label: "Hết hạn", tone: "muted" },
  OFF: { label: "Đã tắt", tone: "muted" },
};

export function VoucherManager({ vouchers, search }: { vouchers: (Voucher & { state: VoucherState })[]; search: string }) {
  const [editing, setEditing] = useState<Voucher | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const current = editing === "new" ? null : editing;
  const [type, setType] = useState<"PERCENTAGE" | "FIXED_AMOUNT">("PERCENTAGE");
  const running = vouchers.filter((v) => v.state === "RUNNING").length;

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
      setError(null);
      const res = await fn();
      if (!res.ok) setError(res.error ?? "Lỗi");
    });

  return (
    <>
      {error && !editing && <div className="mb-4"><Alert>{error}</Alert></div>}
      <DataTable
        minWidth={960}
        toolbar={
          <>
            <div className="flex flex-wrap items-center gap-3">
              <SearchBox defaultValue={search} placeholder="Tìm theo mã hoặc mô tả" />
              <span className="text-sm text-ink-soft">{vouchers.length} mã · <span className="text-emerald-700">{running} đang chạy</span></span>
            </div>
            <Button icon="plus" onClick={() => open("new")}>Tạo mã giảm giá</Button>
          </>
        }
        columns={[
          { label: "Mã" },
          { label: "Mức giảm" },
          { label: "Điều kiện" },
          { label: "Thời gian" },
          { label: "Đã dùng", align: "right" },
          { label: "Trạng thái" },
          { label: "", align: "right" },
        ]}
      >
        {vouchers.map((v) => {
          const st = STATE[v.state];
          const pct = v.usageLimit ? Math.min(100, Math.round((v.usageCount / v.usageLimit) * 100)) : null;
          return (
            <Tr key={v.id} muted={!v.isActive}>
              <Td>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-brand/40 bg-brand/5 px-2 py-0.5 font-mono text-[13px] font-semibold text-brand">
                  <Icon name="ticket" size={13} /> {v.code}
                </span>
                {v.description && <p className="mt-1 max-w-56 truncate text-xs text-ink-soft">{v.description}</p>}
              </Td>
              <Td>
                <span className="font-semibold">{v.discountType === "PERCENTAGE" ? `${v.discountValue}%` : formatVnd(v.discountValue)}</span>
                {v.maxDiscountAmount != null && <p className="text-xs text-ink-soft">tối đa {formatVnd(v.maxDiscountAmount)}</p>}
              </Td>
              <Td className="text-xs text-ink/75">
                <p>{v.minOrderAmount > 0 ? `Đơn từ ${formatVnd(v.minOrderAmount)}` : "Mọi đơn hàng"}</p>
                <p className="text-ink-soft">{v.perUserLimit} lượt / khách</p>
              </Td>
              <Td className="whitespace-nowrap text-xs text-ink/75">
                <p>{formatDateTime(v.startDate)}</p>
                <p className="text-ink-soft">→ {formatDateTime(v.endDate)}</p>
              </Td>
              <Td align="right">
                <Link href={`/admin/vouchers/${v.id}`} className="font-medium hover:text-brand">
                  {v.usageCount}
                  {v.usageLimit != null && <span className="text-ink-soft"> / {v.usageLimit}</span>}
                </Link>
                {pct != null && (
                  <span className="ml-auto mt-1 block h-1 w-16 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                  </span>
                )}
              </Td>
              <Td><Badge tone={st.tone} dot>{st.label}</Badge></Td>
              <Td align="right">
                <div className="flex justify-end gap-0.5">
                  <Link href={`/admin/vouchers/${v.id}`} title="Lịch sử sử dụng" aria-label="Lịch sử sử dụng" className="inline-flex size-8 items-center justify-center rounded-lg text-ink-soft transition hover:bg-brand/10 hover:text-brand">
                    <Icon name="eye" size={17} />
                  </Link>
                  <IconButton icon="edit" label="Sửa" onClick={() => open(v)} />
                  <IconButton icon={v.isActive ? "eyeOff" : "check"} label={v.isActive ? "Tắt mã" : "Bật mã"} tone="brand" disabled={pending} onClick={() => act(() => toggleVoucherAction(v.id))} />
                  <IconButton icon="trash" label="Xoá" tone="danger" disabled={pending} onClick={() => confirm(`Xoá mã ${v.code}?`) && act(() => deleteVoucherAction(v.id))} />
                </div>
              </Td>
            </Tr>
          );
        })}
        {!vouchers.length && (
          <EmptyRow colSpan={7} icon="ticket" action={!search && <Button icon="plus" onClick={() => open("new")}>Tạo mã đầu tiên</Button>}>
            {search ? `Không có mã nào khớp "${search}".` : "Chưa có mã giảm giá."}
          </EmptyRow>
        )}
      </DataTable>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={current ? `Sửa mã ${current.code}` : "Tạo mã giảm giá"}>
        <form key={current?.id ?? "new"} action={submit} className="flex flex-col gap-4">
          {error && <Alert>{error}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mã"><Input name="code" defaultValue={current?.code} className="font-mono uppercase" placeholder="VD: SEAME10" required /></Field>
            <Field label="Loại giảm">
              <Select value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                <option value="PERCENTAGE">Phần trăm (%)</option>
                <option value="FIXED_AMOUNT">Số tiền (₫)</option>
              </Select>
            </Field>
          </div>
          <Field label="Mô tả"><Textarea name="description" defaultValue={current?.description ?? ""} className="min-h-16" placeholder="Hiển thị cho khách khi áp mã" /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={type === "PERCENTAGE" ? "Giảm (%)" : "Giảm (₫)"}>
              <Input name="discountValue" type="number" min={1} max={type === "PERCENTAGE" ? 100 : undefined} defaultValue={current?.discountValue} required />
            </Field>
            <Field label="Đơn tối thiểu (₫)"><Input name="minOrderAmount" type="number" min={0} defaultValue={current?.minOrderAmount ?? 0} /></Field>
            {type === "PERCENTAGE" && (
              <Field label="Giảm tối đa (₫)"><Input name="maxDiscountAmount" type="number" min={0} defaultValue={current?.maxDiscountAmount ?? ""} placeholder="Không giới hạn" /></Field>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Bắt đầu"><Input name="startDate" type="datetime-local" defaultValue={toLocalInput(current ? new Date(current.startDate) : new Date())} required /></Field>
            <Field label="Kết thúc"><Input name="endDate" type="datetime-local" defaultValue={current ? toLocalInput(new Date(current.endDate)) : ""} required /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tổng lượt dùng"><Input name="usageLimit" type="number" min={1} defaultValue={current?.usageLimit ?? ""} placeholder="Không giới hạn" /></Field>
            <Field label="Lượt / khách"><Input name="perUserLimit" type="number" min={1} defaultValue={current?.perUserLimit ?? 1} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={current?.isActive ?? true} className="accent-[var(--brand)]" /> Bật mã ngay</label>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Huỷ</Button>
            <Button type="submit" icon="check" disabled={pending}>{pending ? "Đang lưu…" : "Lưu mã"}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
