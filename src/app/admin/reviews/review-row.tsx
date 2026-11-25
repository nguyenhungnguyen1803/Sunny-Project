"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Badge, Button, Card, Textarea } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { replyReviewAction, toggleReviewAction } from "../actions";

type Review = {
  id: number;
  rating: number;
  comment: string | null;
  adminReply: string | null;
  isActive: boolean;
  createdAt: Date;
  variant: string;
  images: string[];
  customer: string;
  product: { name: string; slug: string };
};

export function ReviewRow({ review: r }: { review: Review }) {
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState(r.adminReply ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) =>
    start(async () => {
      setError(null);
      const res = await fn();
      if (res.ok) after?.();
      else setError(res.error ?? "Lỗi");
    });

  return (
    <Card className={r.isActive ? "" : "opacity-60"}>
      <div className="flex flex-wrap items-start justify-between gap-2 text-sm">
        <div>
          <span className="text-amber-400">{"★".repeat(r.rating)}</span>
          <span className="text-zinc-300">{"★".repeat(5 - r.rating)}</span>
          <span className="ml-2 font-medium">{r.customer}</span>
          <span className="ml-2 text-xs text-zinc-500">{formatDateTime(r.createdAt)}</span>
          {!r.isActive && <Badge className="ml-2 bg-zinc-200 text-zinc-600">Đang ẩn</Badge>}
          <p className="text-xs text-zinc-500">
            <Link href={`/products/${r.product.slug}#reviews`} target="_blank" className="hover:text-brand">{r.product.name}</Link>
            {r.variant && ` · ${r.variant}`}
          </p>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" className="h-8" onClick={() => setReplying((v) => !v)}>{r.adminReply ? "Sửa trả lời" : "Trả lời"}</Button>
          <Button variant="ghost" className="h-8" disabled={pending} onClick={() => run(() => toggleReviewAction(r.id))}>{r.isActive ? "Ẩn" : "Hiện"}</Button>
        </div>
      </div>
      {r.comment && <p className="mt-2 whitespace-pre-line text-sm">{r.comment}</p>}
      {r.images.length > 0 && (
        <div className="mt-2 flex gap-2">
          {r.images.map((src) => (
            <a key={src} href={src} target="_blank" rel="noreferrer" className="relative size-16 overflow-hidden rounded bg-zinc-100">
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </a>
          ))}
        </div>
      )}
      {r.adminReply && !replying && <p className="mt-3 rounded bg-zinc-100 p-2 text-sm"><span className="font-medium">Shop:</span> {r.adminReply}</p>}
      {replying && (
        <div className="mt-3 flex flex-col gap-2">
          <Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Cảm ơn bạn đã ủng hộ shop…" maxLength={2000} />
          <div className="flex gap-2">
            <Button className="h-8" disabled={pending} onClick={() => run(() => replyReviewAction(r.id, reply), () => setReplying(false))}>Lưu</Button>
            <Button variant="ghost" className="h-8" onClick={() => setReplying(false)}>Huỷ</Button>
          </div>
        </div>
      )}
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </Card>
  );
}
