import Link from "next/link";
import { Button, Card, Input, PageTitle, Select, cn } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { formatDateTime, formatVnd, ORDER_STATUS_LABEL } from "@/lib/format";
import { revenueByProduct, revenueOrders, revenueSeries, revenueSummary } from "@/services/revenue";
import { parseRange, PRESETS } from "./range";
import { RevenueChart } from "./revenue-chart";

export default async function RevenuePage({ searchParams }: PageProps<"/admin/revenue">) {
  await requirePageRole("ADMIN");
  const { range, group, preset } = parseRange(await searchParams);
  const [summary, series, products, orders] = await Promise.all([
    revenueSummary(range),
    revenueSeries(range, group),
    revenueByProduct(range),
    revenueOrders(range),
  ]);
  const qs = (patch: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ from: range.from, to: range.to, status: range.status, group, ...patch })) if (v) u.set(k, v);
    return u.toString();
  };
  const negative = products.filter((p) => p.margin < 0);

  const tiles = [
    { label: "Doanh thu", value: formatVnd(summary.revenue) },
    { label: "Lợi nhuận", value: formatVnd(summary.profit), sub: `Biên ${summary.margin.toFixed(1)}%` },
    { label: "Giá vốn", value: formatVnd(summary.cost) },
    { label: "Số đơn", value: summary.orders.toLocaleString("vi-VN") },
    { label: "Giá trị TB / đơn", value: formatVnd(Math.round(summary.avgOrderValue)) },
  ];

  return (
    <>
      <PageTitle actions={<a href={`/admin/revenue/export?${qs({})}`} className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm hover:bg-zinc-50">Xuất CSV</a>}>
        Doanh thu & lợi nhuận
      </PageTitle>

      {/* Filters: one row above the charts */}
      <form className="mb-6 flex flex-wrap items-end gap-3 text-sm">
        <div className="flex gap-1">
          {PRESETS.map((p) => (
            <Link key={p.key} href={`/admin/revenue?${qs({ preset: p.key, from: undefined, to: undefined, group: undefined })}`} className={cn("rounded-full border px-3 py-1.5", preset === p.key ? "border-brand bg-brand text-white" : "border-zinc-300 bg-white")}>
              {p.label}
            </Link>
          ))}
        </div>
        <label className="flex flex-col gap-1">Từ<Input type="date" name="from" defaultValue={range.from} className="h-9" /></label>
        <label className="flex flex-col gap-1">Đến<Input type="date" name="to" defaultValue={range.to} className="h-9" /></label>
        <label className="flex flex-col gap-1">Trạng thái
          <Select name="status" defaultValue={range.status} className="h-9">
            {(Object.keys(ORDER_STATUS_LABEL) as (keyof typeof ORDER_STATUS_LABEL)[]).map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
          </Select>
        </label>
        <label className="flex flex-col gap-1">Nhóm theo
          <Select name="group" defaultValue={group} className="h-9">
            <option value="day">Ngày</option><option value="week">Tuần</option><option value="month">Tháng</option>
          </Select>
        </label>
        <Button type="submit" variant="secondary" className="h-9">Xem</Button>
      </form>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {tiles.map((t) => (
          <Card key={t.label}>
            <p className="text-xs text-zinc-500">{t.label}</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">{t.value}</p>
            {t.sub && <p className="text-xs text-zinc-500">{t.sub}</p>}
          </Card>
        ))}
      </div>
      {summary.itemsMissingCost > 0 && (
        <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          ⚠ {summary.itemsMissingCost} dòng hàng chưa có giá nhập nên được tính giá vốn 0₫. Lợi nhuận đang cao hơn thực tế. Nhập giá nhập cho sản phẩm để các đơn sau tính đúng.
        </p>
      )}

      <Card className="mb-6">
        <h2 className="font-semibold">Doanh thu theo {group === "day" ? "ngày" : group === "week" ? "tuần" : "tháng"}</h2>
        <p className="mb-3 text-xs text-zinc-500">Đơn {ORDER_STATUS_LABEL[range.status].toLowerCase()}, {range.from} → {range.to}. Rê chuột lên cột để xem lợi nhuận và số đơn.</p>
        <RevenueChart data={series} group={group} />
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="overflow-x-auto p-0">
          <h2 className="p-4 pb-2 font-semibold">Theo sản phẩm</h2>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
              <tr><th className="px-4 py-2">Sản phẩm</th><th className="px-4 py-2 text-right">SL</th><th className="px-4 py-2 text-right">Doanh thu</th><th className="px-4 py-2 text-right">Lợi nhuận</th><th className="px-4 py-2 text-right">Biên</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.map((p) => (
                <tr key={`${p.productId}-${p.name}`}>
                  <td className="px-4 py-2">{p.productId ? <Link href={`/admin/products/${p.productId}`} className="hover:text-brand">{p.name}</Link> : p.name}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{p.quantity}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatVnd(p.revenue)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatVnd(p.profit)}</td>
                  <td className={cn("px-4 py-2 text-right tabular-nums", p.margin < 0 && "font-semibold text-red-700")}>{p.margin < 0 && "▼ "}{p.margin.toFixed(1)}%</td>
                </tr>
              ))}
              {!products.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-zinc-500">Không có dữ liệu.</td></tr>}
            </tbody>
          </table>
          {negative.length > 0 && <p className="px-4 py-3 text-xs text-red-700">▼ {negative.length} sản phẩm đang bán lỗ (giá bán thấp hơn giá nhập).</p>}
        </Card>

        <Card className="overflow-x-auto p-0">
          <h2 className="p-4 pb-2 font-semibold">Đơn hàng ({orders.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
              <tr><th className="px-4 py-2">Đơn</th><th className="px-4 py-2">Ngày</th><th className="px-4 py-2 text-right">Tổng</th><th className="px-4 py-2 text-right">Lợi nhuận</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {orders.slice(0, 50).map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-2"><Link href={`/admin/orders/${o.id}`} className="font-mono text-brand hover:underline">{o.orderNumber}</Link><br /><span className="text-xs text-zinc-500">{o.customer}</span></td>
                  <td className="px-4 py-2 text-zinc-600">{formatDateTime(o.date)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatVnd(o.totalAmount)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatVnd(o.profit)}</td>
                </tr>
              ))}
              {!orders.length && <tr><td colSpan={4} className="px-4 py-8 text-center text-zinc-500">Không có đơn.</td></tr>}
            </tbody>
          </table>
          {orders.length > 50 && <p className="px-4 py-3 text-xs text-zinc-500">Hiển thị 50 đơn mới nhất. Xuất CSV để xem đủ.</p>}
        </Card>
      </div>
    </>
  );
}
