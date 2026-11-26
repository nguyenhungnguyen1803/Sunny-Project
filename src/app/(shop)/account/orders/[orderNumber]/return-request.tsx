"use client";
import { useState, useTransition } from "react";
import { ImageUploader } from "@/components/image-uploader";
import { Alert, Button, Card, Field, Select, Textarea } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { createReturnAction } from "../../../actions";

const STATUS = {
  PENDING: { label: "Đang chờ shop duyệt", cls: "bg-amber-50 text-amber-800" },
  APPROVED: { label: "Đã duyệt: vui lòng gửi trả hàng cho shop", cls: "bg-blue-50 text-blue-800" },
  REJECTED: { label: "Bị từ chối", cls: "bg-red-50 text-red-800" },
  COMPLETED: { label: "Đã hoàn tiền", cls: "bg-green-50 text-green-800" },
} as const;

type Existing = { status: keyof typeof STATUS; reason: string; customReason: string | null; adminNote: string | null; createdAt: Date };

export function ReturnRequestSection(props: {
  orderId: number;
  userId: string;
  reasons: readonly string[];
  deadline: Date | null;
  existing: Existing | null;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(props.reasons[0]);
  const [custom, setCustom] = useState("");
  const [images, setImages] = useState<{ ref: string; preview: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (props.existing) {
    const s = STATUS[props.existing.status];
    return (
      <Card className={`text-sm ${s.cls}`}>
        <p className="font-medium">Yêu cầu trả hàng: {s.label}</p>
        <p>Lý do: {props.existing.reason === "Khác" ? props.existing.customReason : props.existing.reason}</p>
        <p className="text-xs opacity-80">Gửi lúc {formatDateTime(props.existing.createdAt)}</p>
        {props.existing.adminNote && <p className="mt-1">Shop phản hồi: {props.existing.adminNote}</p>}
      </Card>
    );
  }
  // `deadline` is only passed while the return window is open (computed on the server).
  if (!props.deadline) return null;

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Button variant="secondary" onClick={() => setOpen(true)}>Yêu cầu trả hàng / hoàn tiền</Button>
        <span className="text-ink-soft">Hạn: {formatDateTime(props.deadline)}</span>
      </div>
    );
  }
  return (
    <Card className="flex max-w-lg flex-col gap-3">
      <h2 className="tracking-[0.04em]">Yêu cầu trả hàng</h2>
      <Field label="Lý do">
        <Select value={reason} onChange={(e) => setReason(e.target.value)}>
          {props.reasons.map((r) => <option key={r}>{r}</option>)}
        </Select>
      </Field>
      {reason === "Khác" && (
        <Field label="Mô tả cụ thể"><Textarea value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={1000} /></Field>
      )}
      <Field label="Ảnh sản phẩm (tối đa 5)" hint="Giúp shop xử lý nhanh hơn">
        <ImageUploader bucket="returns" userId={props.userId} value={images} onChange={setImages} />
      </Field>
      {error && <Alert>{error}</Alert>}
      <div className="flex gap-2">
        <Button
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              const res = await createReturnAction({ orderId: props.orderId, reason, customReason: custom, imagePaths: images.map((i) => i.ref) });
              if (!res.ok) setError(res.error);
            })
          }
        >
          {pending ? "Đang gửi…" : "Gửi yêu cầu"}
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>Huỷ</Button>
      </div>
    </Card>
  );
}
