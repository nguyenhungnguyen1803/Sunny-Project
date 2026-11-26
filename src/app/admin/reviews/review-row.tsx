"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Alert, Badge, Button, IconButton, Td, Textarea, Tr } from "@/components/admin-ui";
import { Icon } from "@/components/icons";
import { Modal } from "@/components/modal";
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

function Stars({ n }: { n: number }) {
  return (
    <span className="whitespace-nowrap text-[15px] leading-none" aria-label={`${n} sao`}>
      <span className="text-amber-400">{"★".repeat(n)}</span>
      <span className="text-ink/15">{"★".repeat(5 - n)}</span>
    </span>
  );
}

/** One review as a table row; reply happens in a popup. */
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
    <Tr muted={!r.isActive}>
      <Td>
        <Link href={`/products/${r.product.slug}#reviews`} target="_blank" className="block max-w-48 truncate font-medium hover:text-brand">{r.product.name}</Link>
        {r.variant && <p className="text-xs text-ink-soft">{r.variant}</p>}
      </Td>
      <Td className="max-w-40 truncate">{r.customer}</Td>
      <Td><Stars n={r.rating} /></Td>
      <Td className="max-w-80">
        {r.comment ? <p className="line-clamp-2 text-ink/85">{r.comment}</p> : <span className="text-ink-soft">Không có nội dung</span>}
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
          {r.images.length > 0 && <span className="inline-flex items-center gap-1"><Icon name="image" size={13} /> {r.images.length} ảnh</span>}
          {r.adminReply && <span className="inline-flex max-w-64 items-center gap-1 truncate text-brand"><Icon name="reply" size={13} /> {r.adminReply}</span>}
        </div>
        {error && <p className="mt-1 text-xs text-warn">{error}</p>}
      </Td>
      <Td className="whitespace-nowrap text-ink/75">{formatDateTime(r.createdAt)}</Td>
      <Td>
        <div className="flex flex-col items-start gap-1">
          {r.adminReply ? <Badge tone="good" dot>Đã trả lời</Badge> : <Badge tone="amber" dot>Chưa trả lời</Badge>}
          {!r.isActive && <Badge tone="muted">Đang ẩn</Badge>}
        </div>
      </Td>
      <Td align="right">
        <div className="flex justify-end gap-0.5">
          <IconButton icon="reply" label={r.adminReply ? "Sửa trả lời" : "Trả lời"} tone="brand" onClick={() => setReplying(true)} />
          <IconButton icon={r.isActive ? "eyeOff" : "eye"} label={r.isActive ? "Ẩn đánh giá" : "Hiện đánh giá"} disabled={pending} onClick={() => run(() => toggleReviewAction(r.id))} />
        </div>

        <Modal open={replying} onClose={() => setReplying(false)} title="Trả lời đánh giá">
          <div className="flex flex-col gap-4 text-left">
            <div className="rounded-lg border border-line bg-muted/40 p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Stars n={r.rating} />
                <span className="font-medium">{r.customer}</span>
                <span className="text-xs text-ink-soft">· {formatDateTime(r.createdAt)}</span>
              </div>
              <p className="mt-1 text-xs text-ink-soft">{r.product.name}{r.variant && ` · ${r.variant}`}</p>
              {r.comment && <p className="mt-2 whitespace-pre-line">{r.comment}</p>}
              {r.images.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.images.map((src) => (
                    <a key={src} href={src} target="_blank" rel="noreferrer" className="relative size-16 overflow-hidden rounded-lg bg-muted">
                      <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                    </a>
                  ))}
                </div>
              )}
            </div>
            {error && <Alert>{error}</Alert>}
            <Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Cảm ơn bạn đã ủng hộ shop…" maxLength={2000} className="min-h-28" autoFocus />
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <Button type="button" variant="ghost" onClick={() => setReplying(false)}>Huỷ</Button>
              <Button icon="reply" disabled={pending || !reply.trim()} onClick={() => run(() => replyReviewAction(r.id, reply), () => setReplying(false))}>
                {pending ? "Đang lưu…" : "Gửi trả lời"}
              </Button>
            </div>
          </div>
        </Modal>
      </Td>
    </Tr>
  );
}
