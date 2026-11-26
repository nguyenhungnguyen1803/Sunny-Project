"use client";
import { useState, useTransition } from "react";
import { Alert, Button, Field, Select } from "@/components/admin-ui";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/format";
import { updateOrderStatusAction } from "../../actions";

type Status = keyof typeof ORDER_STATUS_LABEL;
type PayStatus = keyof typeof PAYMENT_STATUS_LABEL;

/** Suggested next step for each status (any status can still be chosen, like Sunny). */
const NEXT: Partial<Record<Status, Status>> = {
  PENDING: "PROCESSING",
  PROCESSING: "SHIPPING",
  SHIPPING: "DELIVERED",
};

export function OrderStatusForm(props: { orderId: number; status: Status; paymentStatus: PayStatus; paymentMethod: "COD" | "INTERNET_BANKING" }) {
  const [status, setStatus] = useState<Status>(NEXT[props.status] ?? props.status);
  const [pay, setPay] = useState<PayStatus>(props.paymentStatus);
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  if (props.status === "CANCELLED") {
    return <p className="text-sm text-ink/75">Đơn đã huỷ, không thể thay đổi trạng thái.</p>;
  }

  function save() {
    if (status === "CANCELLED" && !confirm("Huỷ đơn hàng này? Nếu đơn đã xuất kho, hàng sẽ được hoàn lại kho.")) return;
    start(async () => {
      setMsg(null);
      const res = await updateOrderStatusAction(props.orderId, status, pay !== props.paymentStatus ? pay : undefined);
      setMsg(res.ok ? { kind: "success", text: "Đã cập nhật" } : { kind: "error", text: res.error });
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Field label="Trạng thái đơn" hint={status === "SHIPPING" && props.status !== "SHIPPING" ? "Chuyển sang Đang giao sẽ trừ tồn kho." : undefined}>
        <Select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
          {(Object.keys(ORDER_STATUS_LABEL) as Status[]).map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}{s === props.status ? " (hiện tại)" : ""}</option>
          ))}
        </Select>
      </Field>
      {props.paymentMethod === "INTERNET_BANKING" && (
        <Field label="Thanh toán" hint="Đánh dấu Đã thanh toán khi đã nhận chuyển khoản.">
          <Select value={pay} onChange={(e) => setPay(e.target.value as PayStatus)}>
            {(Object.keys(PAYMENT_STATUS_LABEL) as PayStatus[]).map((s) => <option key={s} value={s}>{PAYMENT_STATUS_LABEL[s]}</option>)}
          </Select>
        </Field>
      )}
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <Button onClick={save} disabled={pending || (status === props.status && pay === props.paymentStatus)}>
        {pending ? "Đang lưu…" : "Lưu"}
      </Button>
    </div>
  );
}
