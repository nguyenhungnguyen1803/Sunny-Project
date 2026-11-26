import Link from "next/link";
import { Alert, Button, ButtonLink, Card, DataTable, EmptyRow, Input, PageTitle, Select, StatCard, Td, Tr, cn } from "@/components/admin-ui";
import { Icon } from "@/components/icons";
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

  return (
    <>
      <PageTitle
        icon="chart"
        subtitle={`${range.from} → ${range.to} · đơn ${ORDER_STATUS_LABEL[range.status].toLowerCase()}`}
        actions={<ButtonLink href={`/admin/revenue/export?${qs({})}`} variant="secondary" icon="download" prefetch={false}>Xuất CSV</ButtonLink>}
      >
        Doanh thu & lợi nhuận
      </PageTitle>

      {/* Filters */}
      <Card className="mb-6 p-4">
        <form className="flex flex-wrap items-end gap-3 text-sm">
          <div className="flex flex-wrap gap-1 rounded-lg bg-muted/60 p-1">
            {PRESETS.map((p) => (
              <Link
                key={p.key}
                href={`/admin/revenue?${qs({ preset: p.key, from: undefined, to: undefined, group: undefined })}`}
                className={cn("rounded-md px-3 py-1.5 transition", preset === p.key ? "bg-card font-medium text-brand shadow-sm" : "text-ink-soft hover:text-ink")}
              >
                {p.label}
              </Link>
            ))}
          </div>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink/80">Từ ngày<Input type="date" name="from" defaultValue={range.from} /></label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink/80">Đến ngày<Input type="date" name="to" defaultValue={range.to} /></label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink/80">Trạng thái đơn
            <Select name="status" defaultValue={range.status}>
              {(Object.keys(ORDER_STATUS_LABEL) as (keyof typeof ORDER_STATUS_LABEL)[]).map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink/80">Nhóm theo
            <Select name="group" defaultValue={group}>
              <option value="day">Ngày</option><option value="week">Tuần</option><option value="month">Tháng</option>
            </Select>
          </label>
          <Button type="submit" icon="search">Xem báo cáo</Button>
        </form>
      </Card>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard icon="money" label="Doanh thu" value={formatVnd(summary.revenue)} tone="brand" />
        <StatCard icon="chart" label="Lợi nhuận" value={formatVnd(summary.profit)} sub={`Biên lợi nhuận ${summary.margin.toFixed(1)}%`} tone={summary.profit < 0 ? "warn" : "default"} />
        <StatCard icon="package" label="Giá vốn" value={formatVnd(summary.cost)} />
        <StatCard icon="receipt" label="Số đơn" value={summary.orders.toLocaleString("vi-VN")} />
        <StatCard icon="bag" label="Giá trị TB / đơn" value={formatVnd(Math.round(summary.avgOrderValue))} />
      </div>
      {summary.itemsMissingCost > 0 && (
        <div className="mb-6">
          <Alert kind="warning">
            {summary.itemsMissingCost} dòng hàng chưa có giá nhập nên được tính giá vốn 0₫, lợi nhuận đang cao hơn thực tế. Nhập giá nhập cho sản phẩm để các đơn sau tính đúng.
          </Alert>
        </div>
      )}

      <Card className="mb-6" icon="chart" title={`Doanh thu theo ${group === "day" ? "ngày" : group === "week" ? "tuần" : "tháng"}`}>
        <p className="-mt-2 mb-3 text-xs text-ink-soft">Rê chuột lên cột để xem lợi nhuận và số đơn.</p>
        <RevenueChart data={series} group={group} />
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable
          minWidth={520}
          toolbar={<h2 className="flex items-center gap-2 text-[15px] font-semibold"><Icon name="tag" size={18} className="text-brand" /> Theo sản phẩm</h2>}
          columns={[{ label: "Sản phẩm" }, { label: "SL", align: "right" }, { label: "Doanh thu", align: "right" }, { label: "Lợi nhuận", align: "right" }, { label: "Biên", align: "right" }]}
          footer={negative.length > 0 ? <span className="flex items-center gap-1.5 text-warn"><Icon name="alert" size={14} /> {negative.length} sản phẩm đang bán lỗ (giá bán thấp hơn giá nhập).</span> : undefined}
        >
          {products.map((p) => (
            <Tr key={`${p.productId}-${p.name}`}>
              <Td className="max-w-56 truncate">{p.productId ? <Link href={`/admin/products/${p.productId}`} className="font-medium hover:text-brand">{p.name}</Link> : p.name}</Td>
              <Td align="right">{p.quantity}</Td>
              <Td align="right">{formatVnd(p.revenue)}</Td>
              <Td align="right" className={cn(p.profit < 0 && "text-warn")}>{formatVnd(p.profit)}</Td>
              <Td align="right">
                <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-medium", p.margin < 0 ? "bg-warn/10 text-warn" : "bg-emerald-50 text-emerald-700")}>
                  {p.margin < 0 && "▼ "}{p.margin.toFixed(1)}%
                </span>
              </Td>
            </Tr>
          ))}
          {!products.length && <EmptyRow colSpan={5} icon="tag">Không có dữ liệu trong khoảng này.</EmptyRow>}
        </DataTable>

        <DataTable
          minWidth={520}
          toolbar={<h2 className="flex items-center gap-2 text-[15px] font-semibold"><Icon name="receipt" size={18} className="text-brand" /> Đơn hàng <span className="font-normal text-ink-soft">({orders.length})</span></h2>}
          columns={[{ label: "Đơn hàng" }, { label: "Ngày" }, { label: "Tổng", align: "right" }, { label: "Lợi nhuận", align: "right" }]}
          footer={orders.length > 50 ? <span>Hiển thị 50 đơn mới nhất. Xuất CSV để xem đủ.</span> : undefined}
        >
          {orders.slice(0, 50).map((o) => (
            <Tr key={o.id}>
              <Td>
                <Link href={`/admin/orders/${o.id}`} className="font-mono text-[13px] font-medium hover:text-brand">{o.orderNumber}</Link>
                <p className="text-xs text-ink-soft">{o.customer}</p>
              </Td>
              <Td className="whitespace-nowrap text-ink/75">{formatDateTime(o.date)}</Td>
              <Td align="right" className="font-medium">{formatVnd(o.totalAmount)}</Td>
              <Td align="right" className={cn(o.profit < 0 && "text-warn")}>{formatVnd(o.profit)}</Td>
            </Tr>
          ))}
          {!orders.length && <EmptyRow colSpan={4} icon="receipt">Không có đơn trong khoảng này.</EmptyRow>}
        </DataTable>
      </div>
    </>
  );
}
