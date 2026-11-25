import { cn } from "./ui";

/** Read-only star rating; `value` may be fractional (rounded to halves visually by width). */
export function Stars({ value, className }: { value: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className={cn("relative inline-block leading-none text-zinc-300", className)} aria-label={`${value.toFixed(1)} trên 5 sao`} role="img">
      ★★★★★
      <span className="absolute inset-0 overflow-hidden whitespace-nowrap text-amber-400" style={{ width: `${pct}%` }}>
        ★★★★★
      </span>
    </span>
  );
}
