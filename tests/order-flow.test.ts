/**
 * Integration tests for the business rules ported from Sunny, against a real
 * Postgres with the real migrations applied.
 *
 *   TEST_DATABASE_URL=postgres://postgres@localhost:54329/seame_test npm test
 *
 * The database needs tests/supabase-stub.sql + `drizzle-kit migrate` first.
 * Skipped when TEST_DATABASE_URL is not set.
 */
import { eq, sql } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;

const { db } = await import("@/db");
const s = await import("@/db/schema");
const cart = await import("@/services/cart");
const order = await import("@/services/order");
const catalog = await import("@/services/catalog");
const admin = await import("@/services/admin-catalog");

async function newUser(email: string, role: "CUSTOMER" | "ADMIN" | "STAFF" = "CUSTOMER") {
  const [u] = await db.execute<{ id: string }>(
    sql`insert into auth.users (email, raw_user_meta_data) values (${email}, ${JSON.stringify({ first_name: "Test", last_name: "User" })}::jsonb) returning id`,
  );
  if (role !== "CUSTOMER") await db.update(s.profiles).set({ role }).where(eq(s.profiles.id, u.id));
  return u.id;
}

async function stockOf(variantId: number) {
  const [v] = await db.select().from(s.productVariants).where(eq(s.productVariants.id, variantId));
  return v.stockQuantity;
}

describe.skipIf(!url)("order flow (Sunny business rules)", () => {
  let customer: string;
  let other: string;
  let staff: string;
  let productId: number;
  let variantM: number;
  let variantL: number;
  let addressId: number;

  beforeAll(async () => {
    await db.execute(sql`truncate auth.users, public.categories, public.products, public.vouchers, public.system_configs restart identity cascade`);
  });

  beforeEach(async () => {
    await db.execute(sql`truncate auth.users, public.categories, public.products restart identity cascade`);
    customer = await newUser("khach@test.local");
    other = await newUser("khac@test.local");
    staff = await newUser("admin@test.local", "ADMIN");

    const categoryId = await admin.saveCategory({ name: "Áo thun" });
    productId = await admin.saveProduct({
      name: "Áo thun Basic",
      sku: "AT-BASIC",
      price: 200_000,
      salePrice: 180_000,
      costPrice: 90_000,
      categoryIds: [categoryId],
      images: [{ imageUrl: "https://images.unsplash.com/photo-1.jpg", isPrimary: true }],
      variants: [
        { sku: "AT-BASIC-M", size: "M", color: "Đen", stockQuantity: 5 },
        { sku: "AT-BASIC-L", size: "L", color: "Đen", stockQuantity: 2, salePrice: 170_000 },
      ],
    });
    const vs = await db.select().from(s.productVariants).where(eq(s.productVariants.productId, productId));
    variantM = vs.find((v) => v.size === "M")!.id;
    variantL = vs.find((v) => v.size === "L")!.id;

    const [a] = await db
      .insert(s.addresses)
      .values({ userId: customer, recipientName: "Chị Test", phone: "0901234567", addressLine1: "1 Lê Lợi", addressLine2: "Bến Nghé", state: "Quận 1", city: "TP.HCM" })
      .returning();
    addressId = a.id;
  });

  it("creates a profile from auth.users via trigger", async () => {
    const [p] = await db.select().from(s.profiles).where(eq(s.profiles.id, customer));
    expect(p).toMatchObject({ email: "khach@test.local", firstName: "Test", role: "CUSTOMER" });
  });

  it("syncs product stock with the sum of its variants", async () => {
    const [p] = await db.select().from(s.products).where(eq(s.products.id, productId));
    expect(p.stockQuantity).toBe(7);
  });

  it("cart: merges the same variant and enforces stock", async () => {
    await cart.addToCart(customer, productId, variantM, 2);
    await cart.addToCart(customer, productId, variantM, 1);
    const lines = await cart.getCart(customer);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ quantity: 3, unitPrice: 180_000, size: "M" });

    await expect(cart.addToCart(customer, productId, variantM, 3)).rejects.toThrow("Còn lại: 5");
    await expect(cart.addToCart(customer, productId, null, 1)).rejects.toThrow("chọn phân loại");
  });

  it("cart: changing variant merges into an existing line", async () => {
    await cart.addToCart(customer, productId, variantM, 1);
    await cart.addToCart(customer, productId, variantL, 1);
    const [mLine] = (await cart.getCart(customer)).filter((l) => l.productVariantId === variantM);
    await cart.updateCartVariant(customer, mLine.id, variantL);
    const lines = await cart.getCart(customer);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ productVariantId: variantL, quantity: 2, unitPrice: 170_000 });
  });

  it("checkout from cart: totals, 30k shipping under 500k, cart cleared, staff notified, stock untouched", async () => {
    await cart.addToCart(customer, productId, variantM, 2);
    const [line] = await cart.getCart(customer);

    const o = await order.createOrder(customer, { cartItemIds: [line.id], addressId });
    expect(o).toMatchObject({ subtotal: 360_000, shippingFee: 30_000, totalAmount: 390_000, status: "PENDING", paymentStatus: "PENDING" });
    expect(o.orderNumber).toMatch(/^SEA-\d+-[0-9A-F]{6}$/);
    expect(o.shippingAddressText).toBe("1 Lê Lợi, Bến Nghé, Quận 1, TP.HCM, Vietnam");

    expect(await cart.getCart(customer)).toHaveLength(0);
    const items = await db.select().from(s.orderItems).where(eq(s.orderItems.orderId, o.id));
    expect(items[0]).toMatchObject({ quantity: 2, price: 180_000, costPrice: 90_000, size: "M", color: "Đen" });
    expect(await stockOf(variantM)).toBe(5); // Sunny only deducts on SHIPPING

    const notes = await db.select().from(s.notifications).where(eq(s.notifications.userId, staff));
    expect(notes.map((n) => n.type)).toContain("ORDER_NEW");
  });

  it("free shipping at the 500k threshold; bank transfer creates a pending payment", async () => {
    const o = await order.createOrder(customer, {
      buyNow: { productId, productVariantId: variantM, quantity: 3 },
      addressId,
      paymentMethod: "INTERNET_BANKING",
    });
    expect(o).toMatchObject({ subtotal: 540_000, shippingFee: 0, totalAmount: 540_000 });
    const [pay] = await db.select().from(s.payments).where(eq(s.payments.orderId, o.id));
    expect(pay).toMatchObject({ status: "PENDING", amount: 540_000 });
  });

  it("rejects ordering more than in stock, and someone else's address", async () => {
    await expect(
      order.createOrder(customer, { buyNow: { productId, productVariantId: variantL, quantity: 3 }, addressId }),
    ).rejects.toThrow("chỉ còn 2");
    await expect(
      order.createOrder(other, { buyNow: { productId, productVariantId: variantM, quantity: 1 }, addressId }),
    ).rejects.toThrow("không thuộc tài khoản");
  });

  it("status flow: SHIPPING deducts stock, DELIVERED marks COD paid, cancel after shipping restores", async () => {
    const o = await order.createOrder(customer, { buyNow: { productId, productVariantId: variantM, quantity: 2 }, addressId });

    await order.updateOrderStatus(staff, o.id, "PROCESSING");
    expect(await stockOf(variantM)).toBe(5);

    await order.updateOrderStatus(staff, o.id, "SHIPPING");
    expect(await stockOf(variantM)).toBe(3);
    const [p] = await db.select().from(s.products).where(eq(s.products.id, productId));
    expect(p.stockQuantity).toBe(5);
    const moves = await db.select().from(s.inventoryMovements).where(eq(s.inventoryMovements.variantId, variantM));
    expect(moves).toHaveLength(1);
    expect(moves[0]).toMatchObject({ movementType: "EXPORT", quantity: 2, staffId: staff });

    await order.updateOrderStatus(staff, o.id, "DELIVERED");
    const [delivered] = await db.select().from(s.orders).where(eq(s.orders.id, o.id));
    expect(delivered.paymentStatus).toBe("PAID");
    expect(await stockOf(variantM)).toBe(3); // not deducted twice

    await order.updateOrderStatus(staff, o.id, "CANCELLED");
    expect(await stockOf(variantM)).toBe(5);

    await expect(order.updateOrderStatus(staff, o.id, "PENDING")).rejects.toThrow("đã hủy");

    const customerNotes = await db.select().from(s.notifications).where(eq(s.notifications.userId, customer));
    expect(customerNotes.length).toBe(4);
  });

  it("refuses to ship when stock ran out (transaction rolls back)", async () => {
    const a = await order.createOrder(customer, { buyNow: { productId, productVariantId: variantL, quantity: 2 }, addressId });
    const b = await order.createOrder(customer, { buyNow: { productId, productVariantId: variantL, quantity: 1 }, addressId });
    await order.updateOrderStatus(staff, a.id, "SHIPPING");
    await expect(order.updateOrderStatus(staff, b.id, "SHIPPING")).rejects.toThrow("Không đủ hàng");
    const [still] = await db.select().from(s.orders).where(eq(s.orders.id, b.id));
    expect(still.status).toBe("PENDING");
    expect(await stockOf(variantL)).toBe(0);
  });

  it("customer can only cancel their own PENDING order", async () => {
    const o = await order.createOrder(customer, { buyNow: { productId, productVariantId: variantM, quantity: 1 }, addressId });
    await expect(order.cancelMyOrder(other, o.id, "x")).rejects.toThrow("Không tìm thấy");
    expect(await order.getMyOrderByNumber(other, o.orderNumber)).toBeNull();

    await order.updateOrderStatus(staff, o.id, "PROCESSING");
    await expect(order.cancelMyOrder(customer, o.id, "x")).rejects.toThrow("chờ xác nhận");

    const o2 = await order.createOrder(customer, { buyNow: { productId, productVariantId: variantM, quantity: 1 }, addressId });
    await order.cancelMyOrder(customer, o2.id, "Đặt nhầm");
    const [c] = await db.select().from(s.orders).where(eq(s.orders.id, o2.id));
    expect(c).toMatchObject({ status: "CANCELLED", cancelReason: "Đặt nhầm" });
  });

  it("customer order views never include cost price", async () => {
    const o = await order.createOrder(customer, { buyNow: { productId, productVariantId: variantM, quantity: 1 }, addressId });
    const mine = await order.getMyOrderByNumber(customer, o.orderNumber);
    expect(mine!.items[0]).not.toHaveProperty("costPrice");
    const detail = await catalog.getProductBySlug("ao-thun-basic");
    expect(detail).not.toHaveProperty("costPrice");
    expect(detail!.variants[0]).not.toHaveProperty("costPrice");
  });

  it("catalog: filters by category tree, price and search", async () => {
    const parent = await admin.saveCategory({ name: "Nữ" });
    const child = await admin.saveCategory({ name: "Váy", parentId: parent });
    await admin.saveProduct({ name: "Váy hoa", sku: "VAY-1", price: 600_000, categoryIds: [child], stockQuantity: 3 });

    expect((await catalog.listProducts({ categoryIds: [parent] })).map((p) => p.name)).toEqual(["Váy hoa"]);
    expect((await catalog.listProducts({ maxPrice: 200_000 })).map((p) => p.name)).toEqual(["Áo thun Basic"]);
    expect((await catalog.listProducts({ search: "hoa" })).map((p) => p.name)).toEqual(["Váy hoa"]);
    expect((await catalog.listProducts({ sortBy: "price_desc" }))[0].name).toBe("Váy hoa");
  });

  it("admin: removing an ordered variant deactivates it; deleting an ordered product hides it", async () => {
    await order.createOrder(customer, { buyNow: { productId, productVariantId: variantL, quantity: 1 }, addressId });
    const p = await admin.adminGetProduct(productId);
    await admin.saveProduct(
      {
        name: p!.name,
        sku: p!.sku,
        price: p!.price,
        variants: [{ id: variantM, sku: "AT-BASIC-M", size: "M", color: "Đen", stockQuantity: 5 }],
      },
      productId,
    );
    const [l] = await db.select().from(s.productVariants).where(eq(s.productVariants.id, variantL));
    expect(l.isActive).toBe(false);

    expect(await admin.deleteProduct(productId)).toBe("hidden");
    expect(await catalog.getProductBySlug("ao-thun-basic")).toBeNull();
  });

  it("RLS: anon reads only the active catalog, never orders or profiles", async () => {
    await order.createOrder(customer, { buyNow: { productId, productVariantId: variantM, quantity: 1 }, addressId });
    await admin.saveProduct({ name: "Ẩn", sku: "HIDDEN", price: 1, isActive: false });

    const asAnon = async (q: string) =>
      db.transaction(async (tx) => {
        await tx.execute(sql`set local role anon`);
        return tx.execute(sql.raw(q));
      });
    await db.execute(sql`grant usage on schema public to anon; grant select on all tables in schema public to anon`);

    expect((await asAnon("select name from products")).map((r) => r.name)).toEqual(["Áo thun Basic"]);
    expect(await asAnon("select * from orders")).toHaveLength(0);
    expect(await asAnon("select * from profiles")).toHaveLength(0);
    expect(await asAnon("select * from cart_items")).toHaveLength(0);
  });
});
