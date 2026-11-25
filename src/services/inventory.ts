import "server-only";
import { eq, sql } from "drizzle-orm";
import type { db } from "@/db";
import { inventoryMovements, orderItems, products, productVariants } from "@/db/schema";
import { AppError } from "@/lib/errors";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Ported from InventoryService.updateStockForOrder.
 * reducing = true: export stock (order moves to SHIPPING).
 * reducing = false: import stock back (order cancelled after shipping).
 * Must run inside the same transaction as the status change.
 */
export async function updateStockForOrder(
  tx: Tx,
  order: { id: number; orderNumber: string },
  reducing: boolean,
  staffId: string | null,
) {
  const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const touchedProducts = new Set<number>();

  for (const item of items) {
    const delta = reducing ? -item.quantity : item.quantity;

    if (item.productVariantId != null) {
      const [v] = await tx
        .update(productVariants)
        .set({ stockQuantity: sql`${productVariants.stockQuantity} + ${delta}` })
        .where(eq(productVariants.id, item.productVariantId))
        .returning({ productId: productVariants.productId, stock: productVariants.stockQuantity });
      if (!v) continue; // variant was deleted after the order was placed
      touchedProducts.add(v.productId);
      await tx.insert(inventoryMovements).values({
        productId: v.productId,
        variantId: item.productVariantId,
        movementType: reducing ? "EXPORT" : "IMPORT",
        quantity: item.quantity,
        reason: `${reducing ? "Xuất kho" : "Hoàn kho"} cho đơn hàng #${order.orderNumber}`,
        staffId,
      });
    } else if (item.productId != null) {
      const [p] = await tx
        .update(products)
        .set({ stockQuantity: sql`${products.stockQuantity} + ${delta}` })
        .where(eq(products.id, item.productId))
        .returning({ stock: products.stockQuantity });
      if (!p) continue;
      if (p.stock < 0) {
        throw new AppError(`Sản phẩm "${item.productName}" không đủ hàng trong kho`);
      }
      await tx.insert(inventoryMovements).values({
        productId: item.productId,
        movementType: reducing ? "EXPORT" : "IMPORT",
        quantity: item.quantity,
        reason: `${reducing ? "Xuất kho" : "Hoàn kho"} cho đơn hàng #${order.orderNumber}`,
        staffId,
      });
    }
  }

  for (const productId of touchedProducts) await syncProductStock(tx, productId);
}

/** products.stock_quantity = sum of its variants (Sunny keeps both in sync). */
export async function syncProductStock(tx: Tx, productId: number) {
  await tx
    .update(products)
    .set({
      stockQuantity: sql`(select coalesce(sum(${productVariants.stockQuantity}), 0) from ${productVariants} where ${productVariants.productId} = ${productId})`,
    })
    .where(eq(products.id, productId));
}

export type { Tx };
