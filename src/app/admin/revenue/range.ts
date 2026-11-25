import { orderStatus } from "@/db/schema";
import type { GroupBy, RevenueRange } from "@/services/revenue";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Today in Vietnam as yyyy-mm-dd. */
function vnToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

function addDays(d: string, n: number) {
  const t = new Date(`${d}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

export const PRESETS = [
  { key: "7d", label: "7 ngày", days: 7 },
  { key: "30d", label: "30 ngày", days: 30 },
  { key: "90d", label: "90 ngày", days: 90 },
  { key: "365d", label: "12 tháng", days: 365 },
] as const;

/** Parse ?from=&to=&preset=&status=&group= with safe defaults (last 30 days, delivered). */
export function parseRange(sp: Record<string, string | string[] | undefined>) {
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const today = vnToday();
  const preset = PRESETS.find((p) => p.key === get("preset"));
  let to = get("to") && DATE.test(get("to")!) ? get("to")! : today;
  let from = get("from") && DATE.test(get("from")!) ? get("from")! : addDays(to, -29);
  if (preset) {
    to = today;
    from = addDays(today, -(preset.days - 1));
  }
  if (from > to) [from, to] = [to, from];
  // Keep charts readable: cap at ~2 years.
  if (new Date(to).getTime() - new Date(from).getTime() > 730 * 86400_000) from = addDays(to, -730);

  const statusRaw = get("status");
  const status = (orderStatus.enumValues as readonly string[]).includes(statusRaw ?? "")
    ? (statusRaw as RevenueRange["status"])
    : "DELIVERED";

  const days = (new Date(to).getTime() - new Date(from).getTime()) / 86400_000 + 1;
  const groupRaw = get("group");
  const group: GroupBy =
    groupRaw === "day" || groupRaw === "week" || groupRaw === "month"
      ? groupRaw
      : days <= 45
        ? "day"
        : days <= 180
          ? "week"
          : "month";

  return { range: { from, to, status } satisfies RevenueRange, group, preset: preset?.key };
}
