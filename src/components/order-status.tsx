import { Badge, cn } from "@/components/ui";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/format";

type Status = keyof typeof ORDER_STATUS_LABEL;

const STATUS_STYLE: Record<Status, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPING: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-zinc-200 text-zinc-700",
  RETURNED: "bg-purple-100 text-purple-800",
};

export function OrderStatusBadge({ status }: { status: Status }) {
  return <Badge className={STATUS_STYLE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: keyof typeof PAYMENT_STATUS_LABEL }) {
  return (
    <Badge className={status === "PAID" ? "bg-green-100 text-green-800" : status === "PENDING" ? "bg-zinc-100 text-zinc-700" : "bg-red-100 text-red-800"}>
      {PAYMENT_STATUS_LABEL[status]}
    </Badge>
  );
}

const STEPS: Status[] = ["PENDING", "PROCESSING", "SHIPPING", "DELIVERED"];

export function OrderTimeline({ status }: { status: Status }) {
  if (status === "CANCELLED" || status === "RETURNED") {
    return <p className="text-sm text-zinc-600">Đơn hàng {ORDER_STATUS_LABEL[status].toLowerCase()}.</p>;
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-2 text-center text-xs">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-col items-center gap-1.5">
          <span className={cn("h-1.5 w-full rounded-full", i <= current ? "bg-brand" : "bg-zinc-200")} />
          <span className={i <= current ? "font-medium text-zinc-900" : "text-zinc-400"}>{ORDER_STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}
