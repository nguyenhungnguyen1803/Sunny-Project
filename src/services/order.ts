import "server-only";
import { randomBytes } from "node:crypto";
import { and, count, desc, eq, gte, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  cartItems,
  orderItems,
  orders,
  orderStatus,
  payments,
  products,
  productVariants,
  vouchers,
  voucherUsages,
} from "@/db/schema";
import { AppError } from "@/lib/errors";
import { ORDER_STATUS_LABEL } from "@/lib/format";
import { costPrice, primaryImage, unitPrice } from "@/lib/pricing";
import { formatAddress, getOwnAddress } from "./address";
import { getShippingConfig, shippingFeeFor } from "./config";
import { updateStockForOrder } from "./inventory";
import { calculateDiscount, normalizeCode, validateVoucher } from "./voucher";
import { createNotification, notifyStaff } from "./notification";

/** Ported from OrderServiceImpl + AdminOrderController. */

export type OrderStatus = (typeof orderStatus.enumValues)[number];
export type Order = typeof orders.$inferSelect;

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------

export const createOrderInput = z
  .object({
    cartItemIds: z.array(z.number().int().positive()).optional(),
    buyNow: z
      .object({
        productId: z.number().int().positive(),
        productVariantId: z.number().int().positive().nullable(),
        quantity: z.number().int().min(1).max(99),
      })
      .optional(),
    addressId: z.number().int().positive().optional(),
    shippingName: z.string().trim().max(100).optional(),
    shippingPhone: z.string().trim().max(20).optional(),
    shippingAddressText: z.string().trim().max(500).optional(),
    note: z.string().trim().max(1000).optional(),
    paymentMethod: z.enum(["COD", "INTERNET_BANKING"]).default("COD"),
    voucherCode: z.string().trim().max(50).optional(),
  })
  .refine((v) => v.cartItemIds?.length || v.buyNow, {
    message: "Vui lòng chọn sản phẩm từ giỏ hàng hoặc Mua ngay!",
  });
export type CreateOrderInput = z.input<typeof createOrderInput>;

type Line = {
  productId: number;
  variantId: number | null;
  name: string;
  sku: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unitPrice: number;
  costPrice: number | null;
  stock: number;
};

function newOrderNumber() {
  return `SEA-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

async function loadLine(productId: number, variantId: number | null, quantity: number): Promise<Line> {
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, productId), eq(products.isActive, true)),
    with: { variants: { where: eq(productVariants.isActive, true) } },
  });
  if (!product) throw new AppError("Sản phẩm không tồn tại hoặc đã ngừng bán");
  let variant = null;
  if (variantId != null) {
    variant = product.variants.find((v) => v.id === variantId);
    if (!variant) throw new AppError(`Phân loại của "${product.name}" không còn bán`);
  } else if (product.variants.length) {
    throw new AppError(`Vui lòng chọn phân loại cho "${product.name}"`);
  }
  return {
    productId: product.id,
    variantId: variant?.id ?? null,
    name: product.name,
    sku: variant?.sku ?? product.sku,
    size: variant?.size ?? null,
    color: variant?.color ?? null,
    quantity,
    unitPrice: unitPrice(product, variant),
    costPrice: costPrice(product, variant),
    stock: variant ? variant.stockQuantity : product.stockQuantity,
  };
}

export async function createOrder(userId: string, raw: CreateOrderInput) {
  const input = createOrderInput.parse(raw);

  // 1) Lines
  const lines: Line[] = [];
  let cartIdsToRemove: number[] = [];
  if (input.cartItemIds?.length) {
    const rows = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.userId, userId), inArray(cartItems.id, input.cartItemIds)));
    if (!rows.length) throw new AppError("Không có sản phẩm nào trong giỏ để đặt hàng!");
    for (const ci of rows) lines.push(await loadLine(ci.productId, ci.productVariantId, ci.quantity));
    cartIdsToRemove = rows.map((r) => r.id);
  } else if (input.buyNow) {
    const b = input.buyNow;
    lines.push(await loadLine(b.productId, b.productVariantId, b.quantity));
  }

  for (const l of lines) {
    if (l.quantity > l.stock) {
      throw new AppError(`"${l.name}" chỉ còn ${l.stock} sản phẩm trong kho`);
    }
  }

  // 2) Shipping address
  let shippingName: string;
  let shippingPhone: string;
  let shippingAddressText: string;
  if (input.addressId) {
    const addr = await getOwnAddress(userId, input.addressId);
    shippingName = addr.recipientName;
    shippingPhone = addr.phone;
    shippingAddressText = formatAddress(addr);
  } else {
    if (!input.shippingName || !input.shippingPhone || !input.shippingAddressText) {
      throw new AppError("Vui lòng nhập đầy đủ tên, SĐT và địa chỉ giao hàng!");
    }
    shippingName = input.shippingName;
    shippingPhone = input.shippingPhone;
    shippingAddressText = input.shippingAddressText;
  }

  // 3) Money
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const shippingFee = shippingFeeFor(subtotal, await getShippingConfig());

  // 4) Persist atomically
  const order = await db.transaction(async (tx) => {
    // Voucher: lock the row so two orders can't both take the last use (Sunny: findByCodeWithLock).
    let voucher: typeof vouchers.$inferSelect | null = null;
    let discountAmount = 0;
    if (input.voucherCode) {
      [voucher] = await tx
        .select()
        .from(vouchers)
        .where(eq(vouchers.code, normalizeCode(input.voucherCode)))
        .for("update");
      if (!voucher) throw new AppError("Mã voucher không hợp lệ!");
      await validateVoucher(voucher, subtotal, userId, tx);
      discountAmount = calculateDiscount(voucher, subtotal);
    }
    const totalAmount = subtotal + shippingFee - discountAmount;

    const [order] = await tx
      .insert(orders)
      .values({
        orderNumber: newOrderNumber(),
        userId,
        subtotal,
        shippingFee,
        discountAmount,
        totalAmount,
        paymentMethod: input.paymentMethod,
        shippingName,
        shippingPhone,
        shippingAddressText,
        note: input.note || null,
        voucherId: voucher?.id ?? null,
      })
      .returning();

    if (voucher) {
      await tx
        .update(vouchers)
        .set({ usageCount: sql`${vouchers.usageCount} + 1` })
        .where(eq(vouchers.id, voucher.id));
      await tx.insert(voucherUsages).values({ voucherId: voucher.id, userId, orderId: order.id });
    }

    await tx.insert(orderItems).values(
      lines.map((l) => ({
        orderId: order.id,
        productId: l.productId,
        productVariantId: l.variantId,
        productName: l.name,
        productSku: l.sku,
        size: l.size,
        color: l.color,
        quantity: l.quantity,
        price: l.unitPrice,
        totalPrice: l.unitPrice * l.quantity,
        costPrice: l.costPrice,
      })),
    );

    if (input.paymentMethod === "INTERNET_BANKING") {
      await tx.insert(payments).values({
        orderId: order.id,
        paymentMethod: "INTERNET_BANKING",
        amount: totalAmount,
        status: "PENDING",
      });
    }

    if (cartIdsToRemove.length) {
      await tx
        .delete(cartItems)
        .where(and(eq(cartItems.userId, userId), inArray(cartItems.id, cartIdsToRemove)));
    }

    await notifyStaff(
      {
        title: "Đơn hàng mới",
        message: `Đơn hàng #${order.orderNumber} vừa được đặt (${lines.length} sản phẩm).`,
        type: "ORDER_NEW",
        targetUrl: `/admin/orders/${order.id}`,
      },
      tx,
    );
    return order;
  });

  return order;
}

// ---------------------------------------------------------------------------
// Read
// ---------------------------------------------------------------------------

const orderWithItems = {
  items: {
    with: {
      product: {
        columns: { slug: true },
        with: { images: { columns: { imageUrl: true, isPrimary: true, sortOrder: true } } },
      },
    },
  },
} as const;

type ItemWithProduct = {
  costPrice: number | null;
  product: { slug: string; images: Parameters<typeof primaryImage>[0] } | null;
};

/** Flattens slug + primary image onto each item and drops cost prices. */
function withImages<T extends { items: ItemWithProduct[] }>(
  order: T,
): Omit<T, "items"> & {
  items: (Omit<T["items"][number], "product" | "costPrice"> & {
    slug: string | null;
    imageUrl: string | null;
  })[];
} {
  const items = order.items.map(({ product, costPrice: _cost, ...it }) => {
    void _cost;
    return {
      ...it,
      slug: product?.slug ?? null,
      imageUrl: product ? primaryImage(product.images) : null,
    };
  });
  return { ...order, items } as unknown as ReturnType<typeof withImages<T>>;
}

export async function listMyOrders(userId: string, status?: OrderStatus) {
  const rows = await db.query.orders.findMany({
    where: and(eq(orders.userId, userId), status ? eq(orders.status, status) : undefined),
    orderBy: [desc(orders.createdAt)],
    with: orderWithItems,
  });
  return rows.map(withImages);
}

export async function getMyOrderByNumber(userId: string, orderNumber: string) {
  const order = await db.query.orders.findFirst({
    where: and(eq(orders.orderNumber, orderNumber), eq(orders.userId, userId)),
    with: orderWithItems,
  });
  return order ? withImages(order) : null;
}

/** Public tracking page (Sunny: PublicController /orders/{orderNumber}). Masks the phone. */
export async function trackOrder(orderNumber: string) {
  const order = await db.query.orders.findFirst({
    where: eq(orders.orderNumber, orderNumber.trim()),
    columns: {
      orderNumber: true,
      status: true,
      paymentStatus: true,
      paymentMethod: true,
      totalAmount: true,
      shippingName: true,
      shippingPhone: true,
      createdAt: true,
      updatedAt: true,
    },
    with: { items: { columns: { productName: true, size: true, color: true, quantity: true } } },
  });
  if (!order) return null;
  const phone = order.shippingPhone ?? "";
  return {
    ...order,
    shippingPhone: phone.length > 4 ? `${"*".repeat(phone.length - 3)}${phone.slice(-3)}` : phone,
  };
}

// ---------------------------------------------------------------------------
// Customer cancel
// ---------------------------------------------------------------------------

export async function cancelMyOrder(userId: string, orderId: number, reason: string) {
  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
      .for("update");
    if (!order) throw new AppError("Không tìm thấy đơn hàng!");
    if (order.status !== "PENDING") {
      throw new AppError("Chỉ có thể hủy đơn hàng ở trạng thái chờ xác nhận!");
    }
    await tx
      .update(orders)
      .set({ status: "CANCELLED", cancelReason: reason || null })
      .where(eq(orders.id, order.id));
    await releaseVoucher(tx, order);
    await notifyStaff(
      {
        title: "Đơn hàng bị hủy",
        message: `Khách đã hủy đơn #${order.orderNumber}${reason ? `: ${reason}` : ""}`,
        type: "ORDER_CANCELLED",
        targetUrl: `/admin/orders/${order.id}`,
      },
      tx,
    );
    return { ...order, status: "CANCELLED" as const, cancelReason: reason || null };
  });
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

function pgErrorCode(err: unknown): string | undefined {
  for (let e = err; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    if ("code" in e && typeof e.code === "string") return e.code;
  }
  return undefined;
}

async function releaseVoucher(tx: Tx, order: Order) {
  if (!order.voucherId) return;
  await tx
    .update(vouchers)
    .set({ usageCount: sql`greatest(${vouchers.usageCount} - 1, 0)` })
    .where(eq(vouchers.id, order.voucherId));
  await tx.delete(voucherUsages).where(eq(voucherUsages.orderId, order.id));
}

// ---------------------------------------------------------------------------
// Admin / staff
// ---------------------------------------------------------------------------

export type AdminOrderFilters = {
  status?: OrderStatus;
  search?: string;
  from?: Date;
  to?: Date;
  page?: number;
  pageSize?: number;
};

export async function adminListOrders(f: AdminOrderFilters = {}) {
  const pageSize = f.pageSize ?? 20;
  const page = Math.max(1, f.page ?? 1);
  const where: SQL[] = [];
  if (f.status) where.push(eq(orders.status, f.status));
  if (f.from) where.push(gte(orders.createdAt, f.from));
  if (f.to) where.push(lte(orders.createdAt, f.to));
  if (f.search?.trim()) {
    const q = `%${f.search.trim()}%`;
    where.push(
      or(ilike(orders.orderNumber, q), ilike(orders.shippingName, q), ilike(orders.shippingPhone, q))!,
    );
  }
  const cond = where.length ? and(...where) : undefined;

  const [rows, [{ total }], byStatus] = await Promise.all([
    db.query.orders.findMany({
      where: cond,
      orderBy: [desc(orders.createdAt)],
      limit: pageSize,
      offset: (page - 1) * pageSize,
      with: {
        user: { columns: { email: true, firstName: true, lastName: true } },
        items: { columns: { quantity: true } },
      },
    }),
    db.select({ total: count() }).from(orders).where(cond),
    db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status),
  ]);

  return {
    rows,
    total,
    page,
    pageSize,
    countByStatus: Object.fromEntries(byStatus.map((r) => [r.status, r.n])) as Partial<
      Record<OrderStatus, number>
    >,
  };
}

export async function adminGetOrder(orderId: number) {
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
    with: {
      ...orderWithItems,
      user: { columns: { email: true, firstName: true, lastName: true, phone: true } },
      payment: true,
    },
  });
  return order ? withImages(order) : null;
}

/**
 * Ported from OrderServiceImpl.updateStatus + AdminOrderController.updateOrderStatus.
 * - Cancelled orders are frozen.
 * - Stock leaves the warehouse when the order first moves to SHIPPING, and comes
 *   back if a SHIPPING / DELIVERED order is cancelled.
 * - COD orders become PAID on DELIVERED.
 */
export async function updateOrderStatus(
  staffId: string,
  orderId: number,
  newStatus: OrderStatus,
  newPaymentStatus?: Order["paymentStatus"],
): Promise<{ statusChanged: boolean; order: Order; restocked: boolean }> {
  try {
    return await db.transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).for("update");
      if (!order) throw new AppError("Đơn hàng không tồn tại");
      if (order.status === "CANCELLED") {
        throw new AppError("Không thể thay đổi trạng thái của đơn hàng đã hủy!");
      }

      const old = order.status;
      let restocked = false;
      if (newStatus === "SHIPPING" && old !== "SHIPPING" && old !== "DELIVERED") {
        await updateStockForOrder(tx, order, true, staffId);
      } else if (newStatus === "CANCELLED" && (old === "SHIPPING" || old === "DELIVERED")) {
        await updateStockForOrder(tx, order, false, staffId);
        restocked = true;
      }

      let paymentStatus = newPaymentStatus ?? order.paymentStatus;
      if (newStatus === "DELIVERED" && order.paymentMethod === "COD") paymentStatus = "PAID";

      await tx
        .update(orders)
        .set({
          status: newStatus,
          paymentStatus,
          deliveredAt: newStatus === "DELIVERED" && !order.deliveredAt ? new Date() : order.deliveredAt,
        })
        .where(eq(orders.id, order.id));
      if (paymentStatus === "PAID" && order.paymentStatus !== "PAID") {
        await tx
          .update(payments)
          .set({ status: "COMPLETED", paymentTime: new Date() })
          .where(eq(payments.orderId, order.id));
      }
      if (newStatus === "CANCELLED") await releaseVoucher(tx, order);

      if (newStatus !== old) {
        await createNotification(
          order.userId,
          {
            title: "Cập nhật đơn hàng",
            message: `Đơn hàng #${order.orderNumber} đã chuyển sang trạng thái: ${ORDER_STATUS_LABEL[newStatus]}`,
            type: "ORDER_STATUS_UPDATED",
            targetUrl: `/account/orders/${order.orderNumber}`,
          },
          tx,
        );
      }
      return { statusChanged: newStatus !== old, order: { ...order, status: newStatus, paymentStatus }, restocked };
    });
  } catch (err) {
    // variant_stock_non_negative check constraint (Drizzle wraps the pg error in `cause`).
    if (pgErrorCode(err) === "23514") {
      throw new AppError("Không đủ hàng trong kho để giao đơn này");
    }
    throw err;
  }
}

export async function adminDashboardStats() {
  const [[totals], [today], recent] = await Promise.all([
    db
      .select({
        orders: count(),
        revenue: sql<number>`coalesce(sum(${orders.totalAmount}) filter (where ${orders.status} = 'DELIVERED'), 0)::float8`,
        pending: sql<number>`count(*) filter (where ${orders.status} = 'PENDING')::int`,
      })
      .from(orders),
    db
      .select({ n: count() })
      .from(orders)
      .where(gte(orders.createdAt, sql`date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'`)),
    db.query.orders.findMany({ orderBy: [desc(orders.createdAt)], limit: 5 }),
  ]);
  const [lowStock] = await db
    .select({ n: count() })
    .from(products)
    .where(and(eq(products.isActive, true), lte(products.stockQuantity, products.minStockLevel)));
  return { ...totals, todayOrders: today.n, lowStock: lowStock.n, recent };
}
