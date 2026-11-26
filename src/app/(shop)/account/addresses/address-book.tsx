"use client";
import { useState, useTransition } from "react";
import { AddressForm } from "@/components/address-form";
import { Icon } from "@/components/icons";
import { Modal } from "@/components/modal";
import { cn } from "@/components/ui";
import type { Address } from "@/services/address";
import { deleteAddressAction, saveAddressAction } from "../../actions";
import { IconChip, panelCls } from "../parts";

const actionBtn =
  "inline-flex items-center gap-1.5 border border-line bg-surface px-3 py-2 text-[12px] tracking-[0.03em] transition hover:border-brand hover:text-brand disabled:opacity-40";

export function AddressBook({ addresses, defaultName, defaultPhone }: { addresses: Address[]; defaultName: string; defaultPhone: string }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [pending, start] = useTransition();
  const current = typeof editing === "number" ? addresses.find((a) => a.id === editing) : undefined;
  const close = () => setEditing(null);

  function makeDefault(a: Address) {
    start(async () => {
      await saveAddressAction(
        {
          label: a.label ?? "",
          recipientName: a.recipientName,
          phone: a.phone,
          addressLine1: a.addressLine1,
          addressLine2: a.addressLine2 ?? "",
          state: a.state ?? "",
          city: a.city,
          isDefault: true,
        },
        a.id,
      );
    });
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {addresses.map((a) => (
          <article key={a.id} className={cn(panelCls, "flex flex-col", a.isDefault && "border-brand/60")}>
            <div className="flex items-start gap-3 p-5">
              <IconChip name={a.label?.toLowerCase().includes("công ty") ? "package" : "home"} />
              <div className="min-w-0 flex-1 space-y-1.5 text-[14px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] tracking-[0.02em]">{a.label || "Địa chỉ"}</span>
                  {a.isDefault && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[11px] text-white">
                      <Icon name="check" size={12} /> Mặc định
                    </span>
                  )}
                </div>
                <p className="flex items-center gap-2 text-ink/85"><Icon name="user" size={15} className="text-ink-soft" />{a.recipientName}</p>
                <p className="flex items-center gap-2 text-ink/85"><Icon name="phone" size={15} className="text-ink-soft" />{a.phone}</p>
                <p className="flex items-start gap-2 text-ink/75">
                  <Icon name="mapPin" size={15} className="mt-0.5 shrink-0 text-ink-soft" />
                  {[a.addressLine1, a.addressLine2, a.state, a.city].filter(Boolean).join(", ")}
                </p>
              </div>
            </div>
            <div className="mt-auto flex flex-wrap gap-2 border-t border-line px-5 py-3">
              <button type="button" className={actionBtn} onClick={() => setEditing(a.id)}>
                <Icon name="edit" size={15} /> Sửa
              </button>
              {!a.isDefault && (
                <button type="button" className={actionBtn} disabled={pending} onClick={() => makeDefault(a)}>
                  <Icon name="check" size={15} /> Đặt mặc định
                </button>
              )}
              <button
                type="button"
                className={cn(actionBtn, "ml-auto hover:border-warn/50 hover:text-warn")}
                disabled={pending}
                onClick={() => confirm("Xoá địa chỉ này?") && start(async () => void (await deleteAddressAction(a.id)))}
              >
                <Icon name="trash" size={15} /> Xoá
              </button>
            </div>
          </article>
        ))}

        {/* Add tile */}
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="group flex min-h-[200px] flex-col items-center justify-center gap-3 border border-dashed border-ink/25 bg-white/30 p-6 text-center transition hover:border-brand hover:bg-brand/5"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-brand text-white transition group-hover:scale-105">
            <Icon name="plus" size={22} />
          </span>
          <span className="text-[14px] tracking-[0.03em]">Thêm địa chỉ mới</span>
          <span className="text-[12px] text-ink-soft">Chọn tỉnh/thành, phường/xã theo danh sách mới nhất</span>
        </button>
      </div>

      <Modal open={editing !== null} onClose={close} title={current ? "Sửa địa chỉ" : "Thêm địa chỉ"}>
        <AddressForm
          key={editing ?? "closed"}
          address={current}
          defaultName={defaultName}
          defaultPhone={defaultPhone}
          onSaved={close}
          onCancel={close}
        />
      </Modal>
    </>
  );
}
