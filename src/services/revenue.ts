import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import type { OrderStatus } from "./order";

/**
 * Ported from Sunny's RevenueServiceImpl, computed in SQL instead of loading
 * every order into memory.
 * - Revenue = order total (after discount, incl. shipping), as in Sunny.
 * - Cost = order_items.cost_price snapshot × quantity (never today's cost price).
 * - Orders are dated by delivery time (fallback: last update), as in Sunny.
 * - Days are Vietnam days (Asia/Ho_Chi_Minh).
 */

const TZ = "Asia/Ho_Chi_Minh";
export type GroupBy = "day" | "week" | "month";
export type RevenueRange = { from: string; to: string; status: OrderStatus }; // yyyy-mm-dd, inclusive

const orderDate = sql`coalesce(o.delivered_at, o.updated_at)`;

function rangeWhere(r: RevenueRange) {
  return sql`o.status = ${r.status}
    and ${orderDate} >= (${r.from}::date)::timestamp at time zone ${TZ}
    and ${orderDate} <  ((${r.to}::date) + 1)::timestamp at time zone ${TZ}`;
}

/** Per-order cost from snapshots (missing cost counts as 0, like Sunny). */
const orderCost = sql`(select coalesce(sum(coalesce(oi.cost_price, 0) * oi.quantity), 0) from order_items oi where oi.order_id = o.id)`;

export async function revenueSummary(r: RevenueRange) {
  const [row] = await db.execute<{ revenue: string; orders: string; cost: string; missing_cost: string }>(sql`
    select coalesce(sum(o.total_amount), 0) as revenue,
           count(*) as orders,
           coalesce(sum(${orderCost}), 0) as cost,
           (select count(*) from order_items oi join orders o on o.id = oi.order_id
             where ${rangeWhere(r)} and oi.cost_price is null) as missing_cost
    from orders o
    where ${rangeWhere(r)}
  `);
  const revenue = Number(row.revenue);
  const cost = Number(row.cost);
  const orders = Number(row.orders);
  const profit = revenue - cost;
  return {
    revenue,
    orders,
    cost,
    profit,
    avgOrderValue: orders ? revenue / orders : 0,
    margin: revenue > 0 ? (profit / revenue) * 100 : 0,
    itemsMissingCost: Number(row.missing_cost),
  };
}

/** Revenue / profit / order count per day, week or month, with empty periods filled in. */
export async function revenueSeries(r: RevenueRange, groupBy: GroupBy) {
  const unit = sql.raw(`'${groupBy}'`);
  const step = sql.raw(`'1 ${groupBy}'`);
  const rows = await db.execute<{ period: string; revenue: string; profit: string; orders: string }>(sql`
    with periods as (
      select generate_series(date_trunc(${unit}, ${r.from}::date), date_trunc(${unit}, ${r.to}::date), ${step}::interval)::date as period
    ),
    agg as (
      select date_trunc(${unit}, (${orderDate} at time zone ${TZ}))::date as period,
             sum(o.total_amount) as revenue,
             sum(o.total_amount - ${orderCost}) as profit,
             count(*) as orders
      from orders o
      where ${rangeWhere(r)}
      group by 1
    )
    select to_char(p.period, 'YYYY-MM-DD') as period,
           coalesce(a.revenue, 0) as revenue,
           coalesce(a.profit, 0) as profit,
           coalesce(a.orders, 0) as orders
    from periods p left join agg a using (period)
    order by p.period
  `);
  return rows.map((x) => ({
    period: x.period,
    revenue: Number(x.revenue),
    profit: Number(x.profit),
    orders: Number(x.orders),
  }));
}

/** Sunny: getRevenueByProducts + getProfitAnalysis. Item revenue = line totals (before order discount). */
export async function revenueByProduct(r: RevenueRange) {
  const rows = await db.execute<{
    product_id: number | null;
    name: string;
    quantity: string;
    revenue: string;
    cost: string;
  }>(sql`
    select oi.product_id, max(oi.product_name) as name,
           sum(oi.quantity) as quantity,
           sum(oi.total_price) as revenue,
           sum(coalesce(oi.cost_price, 0) * oi.quantity) as cost
    from order_items oi join orders o on o.id = oi.order_id
    where ${rangeWhere(r)}
    group by oi.product_id, case when oi.product_id is null then oi.product_name end
    order by revenue desc
  `);
  return rows.map((x) => {
    const revenue = Number(x.revenue);
    const cost = Number(x.cost);
    return {
      productId: x.product_id,
      name: x.name,
      quantity: Number(x.quantity),
      revenue,
      cost,
      profit: revenue - cost,
      margin: revenue > 0 ? ((revenue - cost) / revenue) * 100 : 0,
    };
  });
}

/** Orders in the range for the table / CSV (Sunny: getRevenueByOrders + exportToCsv). */
export async function revenueOrders(r: RevenueRange) {
  const rows = await db.execute<{
    id: number;
    order_number: string;
    date: string;
    customer: string | null;
    payment_method: string;
    total_amount: string;
    discount_amount: string;
    shipping_fee: string;
    cost: string;
  }>(sql`
    select o.id, o.order_number, ${orderDate} as date, o.shipping_name as customer, o.payment_method,
           o.total_amount, o.discount_amount, o.shipping_fee, ${orderCost} as cost
    from orders o
    where ${rangeWhere(r)}
    order by ${orderDate} desc
  `);
  return rows.map((x) => ({
    id: x.id,
    orderNumber: x.order_number,
    date: new Date(x.date),
    customer: x.customer ?? "",
    paymentMethod: x.payment_method,
    totalAmount: Number(x.total_amount),
    discountAmount: Number(x.discount_amount),
    shippingFee: Number(x.shipping_fee),
    cost: Number(x.cost),
    profit: Number(x.total_amount) - Number(x.cost),
  }));
}
