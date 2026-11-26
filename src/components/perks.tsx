import { formatVnd } from "@/lib/format";

export function perksFor(s: { freeThreshold: number; freeShippingEnabled: boolean; returnDays: number }) {
  return [
    s.freeShippingEnabled
      ? { title: "Miễn phí giao hàng", text: `Cho đơn từ ${formatVnd(s.freeThreshold)}` }
      : { title: "Giao hàng toàn quốc", text: "Nhận hàng trong 2–5 ngày" },
    { title: `Đổi trả ${s.returnDays} ngày`, text: "Còn tem mác, chưa qua sử dụng" },
    { title: "Thanh toán linh hoạt", text: "COD hoặc chuyển khoản QR" },
  ];
}

/** Short perk list, used on the product page. */
export function Perks({ perks }: { perks: ReturnType<typeof perksFor> }) {
  return (
    <ul className="space-y-2 text-[13px] text-ink/75">
      {perks.map((p) => (
        <li key={p.title} className="flex gap-3">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink" aria-hidden />
          <span><span className="text-ink">{p.title}</span> · {p.text}</span>
        </li>
      ))}
    </ul>
  );
}
