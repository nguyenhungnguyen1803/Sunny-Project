"use client";
import { useState, useTransition } from "react";
import { Alert, Button, Card, Select } from "@/components/ui";
import { cancelOrderAction } from "../../../actions";

const REASONS = ["Muốn đổi sản phẩm / size", "Đặt nhầm", "Tìm được giá tốt hơn", "Không còn nhu cầu", "Khác"];

export function CancelOrderButton({ orderId }: { orderId: number }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!open) {
    return <Button variant="secondary" className="self-start text-red-600" onClick={() => setOpen(true)}>Huỷ đơn hàng</Button>;
  }
  return (
    <Card className="flex max-w-md flex-col gap-3">
      <p className="font-medium">Lý do huỷ đơn</p>
      <Select value={reason} onChange={(e) => setReason(e.target.value)}>
        {REASONS.map((r) => <option key={r}>{r}</option>)}
      </Select>
      {error && <Alert>{error}</Alert>}
      <div className="flex gap-2">
        <Button
          variant="danger"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await cancelOrderAction(orderId, reason);
              if (!res.ok) setError(res.error);
            })
          }
        >
          {pending ? "Đang huỷ…" : "Xác nhận huỷ"}
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>Không</Button>
      </div>
    </Card>
  );
}
