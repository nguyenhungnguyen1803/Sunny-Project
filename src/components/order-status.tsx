import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/format";

type Status = keyof typeof ORDER_STATUS_LABEL;

/** Same tones as the SEAME_shop admin badges. */
const TONE = {
  amber: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25",
  info: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
  brand: "bg-brand/10 text-brand ring-1 ring-inset ring-brand/25",
  good: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  warn: "bg-warn/10 text-warn ring-1 ring-inset ring-warn/20",
  muted: "bg-transparent text-ink-soft ring-1 ring-inset ring-line",
} as const;

/** One colour per step so a list can be scanned at a glance. */
const STATUS_TONE: Record<Status, keyof typeof TONE> = {
  PENDING: "amber",
  PROCESSING: "info",
  SHIPPING: "brand",
  DELIVERED: "good",
  CANCELLED: "muted",
  RETURNED: "warn",
};

const badge = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium";
const dot = <span className="size-1.5 rounded-full bg-current opacity-80" />;

export function OrderStatusBadge({ status }: { status: Status }) {
  return <span className={`${badge} ${TONE[STATUS_TONE[status]]}`}>{dot}{ORDER_STATUS_LABEL[status]}</span>;
}

export function PaymentStatusBadge({ status }: { status: keyof typeof PAYMENT_STATUS_LABEL }) {
  const tone = status === "PAID" ? "good" : status === "PENDING" ? "muted" : "warn";
  return <span className={`${badge} ${TONE[tone]}`}>{dot}{PAYMENT_STATUS_LABEL[status]}</span>;
}

const STEPS: Status[] = ["PENDING", "PROCESSING", "SHIPPING", "DELIVERED"];

export function OrderTimeline({ status }: { status: Status }) {
  if (status === "CANCELLED" || status === "RETURNED") {
    return <p className="text-[14px] text-ink/75">Đơn hàng {ORDER_STATUS_LABEL[status].toLowerCase()}.</p>;
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-2 text-center text-[12px] tracking-[0.04em]">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-col items-center gap-2">
          <span className={`h-0.5 w-full ${i <= current ? "bg-brand" : "bg-line"}`} />
          <span className={i <= current ? "text-ink" : "text-ink-soft"}>{ORDER_STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}
