"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Alert, Badge, Button, IconButton, Input, Td, Tr, type Tone } from "@/components/admin-ui";
import { Icon } from "@/components/icons";
import { Modal } from "@/components/modal";
import { formatDateTime, formatVnd, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { decideReturnAction } from "../actions";

const STATUS: Record<"PENDING" | "APPROVED" | "REJECTED" | "COMPLETED", { label: string; tone: Tone }> = {
  PENDING: { label: "Chờ duyệt", tone: "amber" },
  APPROVED: { label: "Đã duyệt, chờ nhận hàng", tone: "info" },
  REJECTED: { label: "Từ chối", tone: "muted" },
  COMPLETED: { label: "Đã hoàn tiền", tone: "good" },
};

type Req = {
  id: number;
  status: keyof typeof STATUS;
  reason: string;
  adminNote: string | null;
  createdAt: Date;
  reviewedAt: Date | null;
  images: string[];
};
type Ord = {
  id: number;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: keyof typeof PAYMENT_METHOD_LABEL;
  customer: string;
  items: { productName: string; size: string | null; color: string | null; quantity: number }[];
} | null;

/** One return request as a table row; review + decision happen in a popup. */
export function ReturnRow({ request: r, order: o }: { request: Req; order: Ord }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const decide = (d: "APPROVE" | "REJECT" | "COMPLETE", msg?: string) => {
    if (msg && !confirm(msg)) return;
    start(async () => {
      setError(null);
      const res = await decideReturnAction(r.id, d, note);
      if (!res.ok) setError(res.error);
      else setOpen(false);
    });
  };
  const s = STATUS[r.status];
  const actionable = r.status === "PENDING" || r.status === "APPROVED";

  return (
    <Tr>
      <Td>
        {o ? <Link href={`/admin/orders/${o.id}`} className="font-mono text-[13px] font-medium hover:text-brand">{o.orderNumber}</Link> : "—"}
        {o && <p className="text-xs text-ink-soft">{formatVnd(o.totalAmount)} · {PAYMENT_METHOD_LABEL[o.paymentMethod]}</p>}
      </Td>
      <Td className="max-w-48 truncate">{o?.customer ?? "—"}</Td>
      <Td className="max-w-72">
        <p className="line-clamp-2">{r.reason}</p>
        {r.images.length > 0 && <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-soft"><Icon name="image" size={13} /> {r.images.length} ảnh</p>}
      </Td>
      <Td className="whitespace-nowrap text-ink/75">{formatDateTime(r.createdAt)}</Td>
      <Td><Badge tone={s.tone} dot>{s.label}</Badge></Td>
      <Td align="right">
        {actionable ? (
          <Button variant={r.status === "PENDING" ? "primary" : "secondary"} className="h-8 px-3" onClick={() => setOpen(true)}>Xử lý</Button>
        ) : (
          <IconButton icon="eye" label="Xem chi tiết" onClick={() => setOpen(true)} />
        )}

        <Modal open={open} onClose={() => setOpen(false)} title={`Yêu cầu trả hàng${o ? ` · ${o.orderNumber}` : ""}`}>
          <div className="flex flex-col gap-4 text-left text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone={s.tone} dot>{s.label}</Badge>
              <span className="text-xs text-ink-soft">Gửi lúc {formatDateTime(r.createdAt)}</span>
            </div>
            {o && (
              <div className="rounded-lg border border-line bg-muted/40 p-4">
                <p className="flex items-center gap-2 font-medium"><Icon name="user" size={15} className="text-ink-soft" /> {o.customer}</p>
                <ul className="mt-2 space-y-1 text-ink/80">
                  {o.items.map((i, k) => (
                    <li key={k} className="flex justify-between gap-3">
                      <span>{i.productName}{(i.color || i.size) && <span className="text-ink-soft"> · {[i.color, i.size].filter(Boolean).join(" / ")}</span>}</span>
                      <span className="tabular-nums">x{i.quantity}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 border-t border-line pt-2 text-right">Tổng đơn <span className="font-semibold">{formatVnd(o.totalAmount)}</span> ({PAYMENT_METHOD_LABEL[o.paymentMethod]})</p>
              </div>
            )}
            <div>
              <p className="mb-1 text-xs font-medium text-ink-soft">Lý do</p>
              <p>{r.reason}</p>
            </div>
            {r.images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {r.images.map((src) => (
                  <a key={src} href={src} target="_blank" rel="noreferrer" className="relative size-20 overflow-hidden rounded-lg bg-muted">
                    <Image src={src} alt="Ảnh trả hàng" fill sizes="80px" className="object-cover" unoptimized />
                  </a>
                ))}
              </div>
            )}
            {r.adminNote && <Alert kind="info">Ghi chú của shop: {r.adminNote}</Alert>}
            {error && <Alert>{error}</Alert>}

            {r.status === "PENDING" && (
              <>
                <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú / hướng dẫn gửi trả (bắt buộc khi từ chối)" />
                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button variant="danger" icon="x" disabled={pending || !note.trim()} title={!note.trim() ? "Nhập lý do từ chối" : undefined} onClick={() => decide("REJECT")}>Từ chối</Button>
                  <Button icon="check" disabled={pending} onClick={() => decide("APPROVE")}>Duyệt yêu cầu</Button>
                </div>
              </>
            )}
            {r.status === "APPROVED" && (
              <div className="flex justify-end border-t border-line pt-4">
                <Button icon="money" disabled={pending} onClick={() => decide("COMPLETE", "Xác nhận đã nhận lại hàng và hoàn tiền cho khách? Đơn sẽ chuyển sang Đã hoàn trả.")}>
                  Đã nhận hàng & hoàn tiền
                </Button>
              </div>
            )}
          </div>
        </Modal>
      </Td>
    </Tr>
  );
}
