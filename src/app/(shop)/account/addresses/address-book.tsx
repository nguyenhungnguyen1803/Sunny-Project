"use client";
import { useState, useTransition } from "react";
import { AddressForm } from "@/components/address-form";
import { Button, Card } from "@/components/ui";
import type { Address } from "@/services/address";
import { deleteAddressAction } from "../../actions";

export function AddressBook({ addresses, defaultName, defaultPhone }: { addresses: Address[]; defaultName: string; defaultPhone: string }) {
  const [editing, setEditing] = useState<number | "new" | null>(addresses.length ? null : "new");
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-col gap-3">
      {editing === "new" ? (
        <Card>
          <h2 className="mb-4 font-semibold">Thêm địa chỉ</h2>
          <AddressForm defaultName={defaultName} defaultPhone={defaultPhone} onSaved={() => setEditing(null)} onCancel={addresses.length ? () => setEditing(null) : undefined} />
        </Card>
      ) : (
        <Button className="self-start" onClick={() => setEditing("new")}>+ Thêm địa chỉ</Button>
      )}
      {addresses.map((a) =>
        editing === a.id ? (
          <Card key={a.id}>
            <AddressForm address={a} onSaved={() => setEditing(null)} onCancel={() => setEditing(null)} />
          </Card>
        ) : (
          <Card key={a.id} className="flex flex-wrap items-start justify-between gap-3 text-sm">
            <div>
              <p>
                <span className="font-medium">{a.recipientName}</span> · {a.phone}
                {a.label && <span className="ml-2 text-zinc-500">({a.label})</span>}
                {a.isDefault && <span className="ml-2 rounded bg-brand/10 px-1.5 py-0.5 text-xs text-brand">Mặc định</span>}
              </p>
              <p className="text-zinc-600">{[a.addressLine1, a.addressLine2, a.state, a.city].filter(Boolean).join(", ")}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setEditing(a.id)}>Sửa</Button>
              <Button
                variant="ghost"
                className="text-red-600"
                disabled={pending}
                onClick={() => confirm("Xoá địa chỉ này?") && start(async () => void (await deleteAddressAction(a.id)))}
              >
                Xoá
              </Button>
            </div>
          </Card>
        ),
      )}
    </div>
  );
}
