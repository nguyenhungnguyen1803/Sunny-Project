"use client";
import { useState, useTransition } from "react";
import { ImageUploader } from "@/components/image-uploader";
import { Alert, Button, Textarea, cn } from "@/components/ui";
import { submitReviewAction } from "../../../actions";

export function ReviewButton({ orderId, productId, userId, reviewed }: { orderId: number; productId: number; userId: string; reviewed: number | null }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [images, setImages] = useState<{ ref: string; preview: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (reviewed) return <span className="text-xs text-amber-500">Đã đánh giá {"★".repeat(reviewed)}</span>;
  if (!open) return <Button variant="secondary" className="h-8 text-xs" onClick={() => setOpen(true)}>Đánh giá</Button>;

  return (
    <div className="mt-2 flex w-full flex-col gap-3 rounded-md border border-zinc-200 bg-zinc-50 p-3">
      <div className="flex gap-1 text-2xl" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} sao`}
            className={cn((hover || rating) >= n ? "text-amber-400" : "text-zinc-300")}
            onMouseEnter={() => setHover(n)}
            onClick={() => setRating(n)}
          >
            ★
          </button>
        ))}
      </div>
      <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Chia sẻ cảm nhận về sản phẩm (chất liệu, form, màu…)" maxLength={2000} />
      <ImageUploader bucket="reviews" userId={userId} value={images} onChange={setImages} />
      {error && <Alert>{error}</Alert>}
      <div className="flex gap-2">
        <Button
          className="h-8 text-xs"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              const res = await submitReviewAction({ orderId, productId, rating, comment, images: images.map((i) => i.ref) });
              if (!res.ok) setError(res.error);
            })
          }
        >
          {pending ? "Đang gửi…" : "Gửi đánh giá"}
        </Button>
        <Button variant="ghost" className="h-8 text-xs" onClick={() => setOpen(false)}>Huỷ</Button>
      </div>
    </div>
  );
}
