import "server-only";
import { and, eq, gt, inArray, isNull, or } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { orderItems, products, productVariants, stockNotifications } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { sendBackInStock } from "./email";

/** Ported from Sunny's StockNotificationService ("Báo tôi khi có hàng"). */

export async function registerStockNotification(email: string, productId: number, variantId: number | null) {
  const addr = z.string().trim().toLowerCase().email("Email không hợp lệ").parse(email);
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, productId), eq(products.isActive, true)),
    columns: { id: true },
  });
  if (!product) throw new AppError("Sản phẩm không tồn tại");

  const [existing] = await db
    .select({ id: stockNotifications.id })
    .from(stockNotifications)
    .where(
      and(
        eq(stockNotifications.email, addr),
        eq(stockNotifications.productId, productId),
        variantId == null ? isNull(stockNotifications.variantId) : eq(stockNotifications.variantId, variantId),
        eq(stockNotifications.status, "PENDING"),
      ),
    );
  if (existing) return; // already registered: same result for the user
  await db.insert(stockNotifications).values({ email: addr, productId, variantId });
}

/**
 * Email every PENDING subscriber whose product / variant is now in stock,
 * then mark them NOTIFIED. Safe to call any time (idempotent).
 */
export async function notifyBackInStockForProduct(productId: number) {
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, productId), eq(products.isActive, true)),
    columns: { id: true, name: true, slug: true, stockQuantity: true },
    with: {
      variants: {
        where: and(eq(productVariants.isActive, true), gt(productVariants.stockQuantity, 0)),
        columns: { id: true, size: true, color: true },
      },
    },
  });
  if (!product) return 0;

  const inStockVariantIds = product.variants.map((v) => v.id);
  const conds = [];
  if (inStockVariantIds.length) conds.push(inArray(stockNotifications.variantId, inStockVariantIds));
  if (product.stockQuantity > 0) conds.push(isNull(stockNotifications.variantId));
  if (!conds.length) return 0;

  const due = await db
    .update(stockNotifications)
    .set({ status: "NOTIFIED" })
    .where(
      and(eq(stockNotifications.productId, productId), eq(stockNotifications.status, "PENDING"), or(...conds)),
    )
    .returning();

  for (const n of due) {
    const v = product.variants.find((x) => x.id === n.variantId);
    await sendBackInStock(n.email, product.name, product.slug, v ? [v.color, v.size].filter(Boolean).join(" / ") : null);
  }
  return due.length;
}

/** After a shipped order is cancelled and its stock comes back. */
export async function notifyBackInStockForOrder(orderId: number) {
  const rows = await db
    .selectDistinct({ productId: orderItems.productId })
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  for (const r of rows) if (r.productId != null) await notifyBackInStockForProduct(r.productId);
}
