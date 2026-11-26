import { formatVnd } from "@/lib/format";

/** Sale price: struck-through list price first, then the selling price. */
export function Price({ price, compareAt, large }: { price: number; compareAt?: number | null; large?: boolean }) {
  const onSale = compareAt != null && compareAt > price;
  return (
    <span className={`flex flex-wrap items-baseline gap-x-2.5 tracking-[0.06em] ${large ? "text-[17px]" : "text-[14px]"}`}>
      {onSale && (
        <s className="text-ink-soft">
          <span className="sr-only">Giá gốc </span>
          {formatVnd(compareAt)}
        </s>
      )}
      <span>
        {onSale && <span className="sr-only">Giá sale </span>}
        {formatVnd(price)}
      </span>
    </span>
  );
}

export function discountPercent(price: number, compareAt: number | null | undefined) {
  return compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0;
}
