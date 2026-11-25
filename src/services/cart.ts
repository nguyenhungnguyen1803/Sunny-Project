import "server-only";
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, products, productVariants } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { listPrice, primaryImage, unitPrice } from "@/lib/pricing";

/**
 * Ported from CartItemServiceImpl. Every function takes the user id from the
 * caller (already authenticated), never from the client.
 */

export type CartLine = {
  id: number;
  productId: number;
  productVariantId: number | null;
  name: string;
  slug: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  stockQuantity: number;
  imageUrl: string | null;
};

export async function getCart(userId: string): Promise<CartLine[]> {
  const rows = await db.query.cartItems.findMany({
    where: eq(cartItems.userId, userId),
    orderBy: [asc(cartItems.createdAt)],
    with: {
      product: { with: { images: { columns: { imageUrl: true, isPrimary: true, sortOrder: true } } } },
      variant: true,
    },
  });
  return rows.map((ci) => ({
    id: ci.id,
    productId: ci.productId,
    productVariantId: ci.productVariantId,
    name: ci.product.name,
    slug: ci.product.slug,
    size: ci.variant?.size ?? null,
    color: ci.variant?.color ?? null,
    quantity: ci.quantity,
    unitPrice: unitPrice(ci.product, ci.variant),
    originalPrice: listPrice(ci.product, ci.variant),
    stockQuantity: ci.variant ? ci.variant.stockQuantity : ci.product.stockQuantity,
    imageUrl: primaryImage(ci.product.images),
  }));
}

export async function getCartCount(userId: string): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`coalesce(sum(${cartItems.quantity}), 0)::int` })
    .from(cartItems)
    .where(eq(cartItems.userId, userId));
  return row?.n ?? 0;
}

async function loadStock(productId: number, variantId: number | null) {
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, productId), eq(products.isActive, true)),
    columns: { id: true, stockQuantity: true },
    with: { variants: { where: eq(productVariants.isActive, true), columns: { id: true } } },
  });
  if (!product) throw new AppError("Sản phẩm không tồn tại hoặc đã ngừng bán");

  if (variantId == null) {
    if (product.variants.length) throw new AppError("Vui lòng chọn phân loại (size / màu)");
    return product.stockQuantity;
  }
  const variant = await db.query.productVariants.findFirst({
    where: and(
      eq(productVariants.id, variantId),
      eq(productVariants.productId, productId),
      eq(productVariants.isActive, true),
    ),
    columns: { stockQuantity: true },
  });
  if (!variant) throw new AppError("Phân loại không thuộc sản phẩm này");
  return variant.stockQuantity;
}

function assertStock(quantity: number, available: number) {
  if (quantity < 1) throw new AppError("Số lượng phải lớn hơn 0");
  if (quantity > available) throw new AppError(`Số lượng trong kho không đủ. Còn lại: ${available}`);
}

function lineWhere(userId: string, productId: number, variantId: number | null) {
  return and(
    eq(cartItems.userId, userId),
    eq(cartItems.productId, productId),
    variantId == null ? isNull(cartItems.productVariantId) : eq(cartItems.productVariantId, variantId),
  );
}

export async function addToCart(
  userId: string,
  productId: number,
  variantId: number | null,
  quantity: number,
) {
  const available = await loadStock(productId, variantId);
  const [existing] = await db.select().from(cartItems).where(lineWhere(userId, productId, variantId));

  if (existing) {
    const next = existing.quantity + quantity;
    assertStock(next, available);
    await db.update(cartItems).set({ quantity: next }).where(eq(cartItems.id, existing.id));
  } else {
    assertStock(quantity, available);
    await db
      .insert(cartItems)
      .values({ userId, productId, productVariantId: variantId, quantity });
  }
}

async function ownLine(userId: string, cartItemId: number) {
  const [line] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
  if (!line) throw new AppError("Không tìm thấy sản phẩm trong giỏ");
  return line;
}

export async function updateCartQuantity(userId: string, cartItemId: number, quantity: number) {
  const line = await ownLine(userId, cartItemId);
  assertStock(quantity, await loadStock(line.productId, line.productVariantId));
  await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, line.id));
}

/** Change size/colour; merges into an existing line with the same variant. */
export async function updateCartVariant(userId: string, cartItemId: number, variantId: number) {
  const line = await ownLine(userId, cartItemId);
  const available = await loadStock(line.productId, variantId);
  await db.transaction(async (tx) => {
    const [dup] = await tx
      .select()
      .from(cartItems)
      .where(lineWhere(userId, line.productId, variantId));
    if (dup && dup.id !== line.id) {
      const merged = dup.quantity + line.quantity;
      assertStock(merged, available);
      await tx.update(cartItems).set({ quantity: merged }).where(eq(cartItems.id, dup.id));
      await tx.delete(cartItems).where(eq(cartItems.id, line.id));
    } else {
      assertStock(line.quantity, available);
      await tx.update(cartItems).set({ productVariantId: variantId }).where(eq(cartItems.id, line.id));
    }
  });
}

export async function removeFromCart(userId: string, cartItemIds: number[]) {
  if (!cartItemIds.length) return;
  await db
    .delete(cartItems)
    .where(and(eq(cartItems.userId, userId), inArray(cartItems.id, cartItemIds)));
}
