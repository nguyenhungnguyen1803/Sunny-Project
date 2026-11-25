"use client";
import { useEffect, useRef, useState } from "react";
import { formatVnd } from "@/lib/format";

type Point = { period: string; revenue: number; profit: number; orders: number };

/** Compact VND for axis ticks: 1.2tr, 850k. */
function shortVnd(v: number) {
  if (v >= 1e9) return `${+(v / 1e9).toFixed(1)}tỷ`;
  if (v >= 1e6) return `${+(v / 1e6).toFixed(1)}tr`;
  if (v >= 1e3) return `${Math.round(v / 1e3)}k`;
  return String(v);
}

/** Round tick step (1, 2, 2.5, 5 × 10^n) so labels read 0, 1tr, 2tr… */
function niceStep(raw: number) {
  if (raw <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
}

function periodLabel(p: string, group: "day" | "week" | "month", long = false) {
  const [y, m, d] = p.split("-");
  if (group === "month") return long ? `Tháng ${+m}/${y}` : `${+m}/${y.slice(2)}`;
  if (group === "week") return long ? `Tuần từ ${+d}/${+m}/${y}` : `${+d}/${+m}`;
  return long ? `${+d}/${+m}/${y}` : `${+d}/${+m}`;
}

/**
 * Single-series bar chart (revenue). One series -> no legend; the title names it.
 * Bars <= 24px, 4px rounded data-end, square at the baseline; hairline grid;
 * hover/focus tooltip with revenue, profit and order count.
 */
export function RevenueChart({ data, group }: { data: Point[]; group: "day" | "week" | "month" }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(320, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const height = 260;
  const pad = { top: 12, right: 8, bottom: 28, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const step = niceStep(Math.max(...data.map((d) => d.revenue), 0) / 4);
  const max = Math.max(step, Math.ceil(Math.max(...data.map((d) => d.revenue), 0) / step) * step);
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const band = plotW / Math.max(1, data.length);
  const barW = Math.max(2, Math.min(24, band * 0.7));
  const y = (v: number) => pad.top + plotH - (v / max) * plotH;
  const labelEvery = Math.ceil(data.length / Math.max(1, Math.floor(plotW / 56)));

  const a = active != null ? data[active] : null;
  const ax = active != null ? pad.left + band * active + band / 2 : 0;

  return (
    <div ref={wrap} className="relative w-full" onMouseLeave={() => setActive(null)}>
      <svg width={width} height={height} role="img" aria-label="Biểu đồ doanh thu theo thời gian" className="block">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="#e4e4e7" strokeWidth={1} />
            <text x={pad.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" className="fill-zinc-500 text-[11px] tabular-nums">
              {shortVnd(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = pad.left + band * i + band / 2;
          const top = y(d.revenue);
          const h = pad.top + plotH - top;
          const r = Math.min(4, h, barW / 2);
          const x0 = cx - barW / 2;
          // Rounded top corners only, square at the baseline.
          const path =
            h > 0
              ? `M${x0},${top + h} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x0 + barW - r} Q${x0 + barW},${top} ${x0 + barW},${top + r} V${top + h} Z`
              : "";
          return (
            <g key={d.period}>
              {path && <path d={path} fill="#2a78d6" opacity={active == null || active === i ? 1 : 0.45} />}
              {/* Hit target: the whole band, taller than the mark. */}
              <rect
                x={pad.left + band * i}
                y={pad.top}
                width={band}
                height={plotH}
                fill="transparent"
                tabIndex={0}
                aria-label={`${periodLabel(d.period, group, true)}: ${formatVnd(d.revenue)}, ${d.orders} đơn`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="outline-none"
              />
              {i % labelEvery === 0 && (
                <text x={cx} y={height - 8} textAnchor="middle" className="fill-zinc-500 text-[11px] tabular-nums">
                  {periodLabel(d.period, group)}
                </text>
              )}
            </g>
          );
        })}
        <line x1={pad.left} x2={width - pad.right} y1={pad.top + plotH} y2={pad.top + plotH} stroke="#a1a1aa" strokeWidth={1} />
      </svg>
      {a && (
        <div
          className="pointer-events-none absolute z-10 w-48 rounded-md border border-zinc-200 bg-white p-2.5 text-xs shadow-lg"
          style={{ left: Math.min(Math.max(ax - 96, 0), width - 192), top: 0 }}
        >
          <p className="mb-1 font-medium text-zinc-900">{periodLabel(a.period, group, true)}</p>
          <p className="flex justify-between"><span className="flex items-center gap-1.5 text-zinc-600"><span className="size-2 rounded-sm bg-[#2a78d6]" />Doanh thu</span><span className="tabular-nums text-zinc-900">{formatVnd(a.revenue)}</span></p>
          <p className="flex justify-between text-zinc-600"><span>Lợi nhuận</span><span className="tabular-nums text-zinc-900">{formatVnd(a.profit)}</span></p>
          <p className="flex justify-between text-zinc-600"><span>Số đơn</span><span className="tabular-nums text-zinc-900">{a.orders}</span></p>
        </div>
      )}
    </div>
  );
}
