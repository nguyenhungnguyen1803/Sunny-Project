"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Badge, Button, Card, Input } from "@/components/ui";
import { formatDateTime, formatVnd, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { decideReturnAction } from "../actions";

const STATUS = {
  PENDING: { label: "Chờ duyệt", cls: "bg-amber-100 text-amber-800" },
  APPROVED: { label: "Đã duyệt, chờ nhận hàng", cls: "bg-blue-100 text-blue-800" },
  REJECTED: { label: "Từ chối", cls: "bg-zinc-200 text-zinc-700" },
  COMPLETED: { label: "Đã hoàn tiền", cls: "bg-green-100 text-green-800" },
} as const;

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

export function ReturnRow({ request: r, order: o }: { request: Req; order: Ord }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const decide = (d: "APPROVE" | "REJECT" | "COMPLETE", msg?: string) => {
    if (msg && !confirm(msg)) return;
    start(async () => {
      setError(null);
      const res = await decideReturnAction(r.id, d, note);
      if (!res.ok) setError(res.error);
    });
  };
  const s = STATUS[r.status];

  return (
    <Card className="flex flex-col gap-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>
          {o ? <Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold text-brand hover:underline">{o.orderNumber}</Link> : "—"}
          <span className="ml-2 text-zinc-500">{formatDateTime(r.createdAt)}</span>
        </span>
        <Badge className={s.cls}>{s.label}</Badge>
      </div>
      {o && (
        <p className="text-zinc-600">
          {o.customer} · {formatVnd(o.totalAmount)} ({PAYMENT_METHOD_LABEL[o.paymentMethod]})
          <br />
          {o.items.map((i) => `${i.productName}${i.color || i.size ? ` (${[i.color, i.size].filter(Boolean).join("/")})` : ""} ×${i.quantity}`).join(", ")}
        </p>
      )}
      <p><span className="font-medium">Lý do:</span> {r.reason}</p>
      {r.images.length > 0 && (
        <div className="flex gap-2">
          {r.images.map((src) => (
            <a key={src} href={src} target="_blank" rel="noreferrer" className="relative size-20 overflow-hidden rounded bg-zinc-100">
              <Image src={src} alt="Ảnh trả hàng" fill sizes="80px" className="object-cover" unoptimized />
            </a>
          ))}
        </div>
      )}
      {r.adminNote && <p className="text-zinc-600">Ghi chú: {r.adminNote}</p>}

      {r.status === "PENDING" && (
        <div className="flex flex-wrap items-center gap-2">
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú / hướng dẫn gửi trả cho khách" className="h-9 max-w-md" />
          <Button className="h-9" disabled={pending} onClick={() => decide("APPROVE")}>Duyệt</Button>
          <Button variant="secondary" className="h-9 text-red-600" disabled={pending || !note.trim()} title={!note.trim() ? "Nhập lý do từ chối" : undefined} onClick={() => decide("REJECT")}>Từ chối</Button>
        </div>
      )}
      {r.status === "APPROVED" && (
        <Button className="self-start" disabled={pending} onClick={() => decide("COMPLETE", "Xác nhận đã nhận lại hàng và hoàn tiền cho khách? Đơn sẽ chuyển sang Đã hoàn trả.")}>
          Đã nhận hàng & hoàn tiền
        </Button>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </Card>
  );
}
