import type { NextRequest } from "next/server";
import { AuthError, requireRole } from "@/lib/auth";
import { revenueOrders } from "@/services/revenue";
import { parseRange } from "../range";

/** CSV export of the orders in range (Sunny: RevenueController /export). Opens in Excel (UTF-8 BOM). */
export async function GET(request: NextRequest) {
  try {
    await requireRole("ADMIN");
  } catch (err) {
    if (err instanceof AuthError) return new Response(err.message, { status: err.status });
    throw err;
  }
  const { range } = parseRange(Object.fromEntries(request.nextUrl.searchParams));
  const rows = await revenueOrders(range);

  const esc = (v: string | number) => {
    const s = String(v);
    // Quote, and neutralise spreadsheet formulas (=, +, -, @).
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const header = ["Mã đơn", "Ngày", "Khách hàng", "Thanh toán", "Phí ship", "Giảm giá", "Tổng tiền", "Giá vốn", "Lợi nhuận"];
  const lines = rows.map((o) =>
    [
      o.orderNumber,
      o.date.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }),
      o.customer,
      o.paymentMethod,
      o.shippingFee,
      o.discountAmount,
      o.totalAmount,
      o.cost,
      o.profit,
    ]
      .map(esc)
      .join(","),
  );
  const csv = "﻿" + [header.map(esc).join(","), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="doanh-thu_${range.from}_${range.to}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
