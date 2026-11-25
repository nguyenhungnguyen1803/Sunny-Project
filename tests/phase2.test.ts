/**
 * Phase 2 business rules (vouchers, reviews, returns, back-in-stock, revenue).
 * Same setup as order-flow.test.ts; skipped unless TEST_DATABASE_URL is set.
 */
import { eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { CreateOrderInput } from "@/services/order";

const url = process.env.TEST_DATABASE_URL;
if (url) {
  process.env.DATABASE_URL = url;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
}

const { db } = await import("@/db");
const s = await import("@/db/schema");
const order = await import("@/services/order");
const admin = await import("@/services/admin-catalog");
const voucher = await import("@/services/voucher");
const review = await import("@/services/review");
const returns = await import("@/services/return-request");
const stock = await import("@/services/stock-notification");
const revenue = await import("@/services/revenue");

async function newUser(email: string, role: "CUSTOMER" | "ADMIN" = "CUSTOMER") {
  const [u] = await db.execute<{ id: string }>(sql`insert into auth.users (email) values (${email}) returning id`);
  if (role !== "CUSTOMER") await db.update(s.profiles).set({ role }).where(eq(s.profiles.id, u.id));
  return u.id;
}

const day = 86400_000;
const vnToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

describe.skipIf(!url)("phase 2", () => {
  let customer: string;
  let other: string;
  let staff: string;
  let productId: number;
  let variantId: number;
  let addressId: number;
  let addressOther: number;

  async function placeDelivered(user: string, addr: number, qty = 1, extra: Partial<CreateOrderInput> = {}) {
    const o = await order.createOrder(user, { buyNow: { productId, productVariantId: variantId, quantity: qty }, addressId: addr, ...extra });
    await order.updateOrderStatus(staff, o.id, "SHIPPING");
    await order.updateOrderStatus(staff, o.id, "DELIVERED");
    return o;
  }

  beforeEach(async () => {
    await db.execute(sql`truncate auth.users, public.categories, public.products, public.vouchers restart identity cascade`);
    customer = await newUser("khach@test.local");
    other = await newUser("khac@test.local");
    staff = await newUser("admin@test.local", "ADMIN");
    productId = await admin.saveProduct({
      name: "Váy lụa",
      sku: "VL",
      price: 400_000,
      costPrice: 150_000,
      variants: [{ sku: "VL-S", size: "S", stockQuantity: 20 }],
    });
    [{ id: variantId }] = await db.select({ id: s.productVariants.id }).from(s.productVariants);
    const addr = { recipientName: "A", phone: "0901234567", addressLine1: "1 A", city: "HN" };
    [{ id: addressId }] = await db.insert(s.addresses).values({ ...addr, userId: customer }).returning();
    [{ id: addressOther }] = await db.insert(s.addresses).values({ ...addr, userId: other }).returning();
  });

  // ---------------- vouchers ----------------

  describe("vouchers", () => {
    const base = () => ({
      startDate: new Date(Date.now() - day),
      endDate: new Date(Date.now() + day),
    });

    it("percentage with cap, applied on subtotal; usage counted and released on cancel", async () => {
      await voucher.saveVoucher({ code: "giam20", discountType: "PERCENTAGE", discountValue: 20, maxDiscountAmount: 100_000, ...base() });
      const preview = await voucher.previewVoucher("GIAM20", 800_000, customer);
      expect(preview).toMatchObject({ code: "GIAM20", discount: 100_000 }); // 20% = 160k, capped at 100k

      const o = await order.createOrder(customer, { buyNow: { productId, productVariantId: variantId, quantity: 2 }, addressId, voucherCode: "giam20" });
      expect(o).toMatchObject({ subtotal: 800_000, shippingFee: 0, discountAmount: 100_000, totalAmount: 700_000 });
      let [v] = await db.select().from(s.vouchers);
      expect(v.usageCount).toBe(1);

      await order.cancelMyOrder(customer, o.id, "đổi ý");
      [v] = await db.select().from(s.vouchers);
      expect(v.usageCount).toBe(0);
      expect(await db.select().from(s.voucherUsages)).toHaveLength(0);
    });

    it("enforces min order, dates, total and per-customer limits", async () => {
      await voucher.saveVoucher({ code: "MIN1M", discountType: "FIXED_AMOUNT", discountValue: 50_000, minOrderAmount: 1_000_000, ...base() });
      await expect(voucher.previewVoucher("MIN1M", 400_000, customer)).rejects.toThrow("giá trị tối thiểu");

      await voucher.saveVoucher({ code: "LATER", discountType: "FIXED_AMOUNT", discountValue: 1, startDate: new Date(Date.now() + day), endDate: new Date(Date.now() + 2 * day) });
      await expect(voucher.previewVoucher("LATER", 400_000, customer)).rejects.toThrow("chưa đến");

      await voucher.saveVoucher({ code: "ONE", discountType: "FIXED_AMOUNT", discountValue: 10_000, usageLimit: 2, perUserLimit: 1, ...base() });
      await order.createOrder(customer, { buyNow: { productId, productVariantId: variantId, quantity: 1 }, addressId, voucherCode: "ONE" });
      await expect(
        order.createOrder(customer, { buyNow: { productId, productVariantId: variantId, quantity: 1 }, addressId, voucherCode: "ONE" }),
      ).rejects.toThrow("hết lượt sử dụng voucher");
      await order.createOrder(other, { buyNow: { productId, productVariantId: variantId, quantity: 1 }, addressId: addressOther, voucherCode: "ONE" });
      await expect(voucher.previewVoucher("ONE", 400_000, staff)).rejects.toThrow("Voucher đã hết lượt");
    });

    it("concurrent orders cannot both take the last use (row lock)", async () => {
      await voucher.saveVoucher({ code: "LAST", discountType: "FIXED_AMOUNT", discountValue: 10_000, usageLimit: 1, ...base() });
      const results = await Promise.allSettled([
        order.createOrder(customer, { buyNow: { productId, productVariantId: variantId, quantity: 1 }, addressId, voucherCode: "LAST" }),
        order.createOrder(other, { buyNow: { productId, productVariantId: variantId, quantity: 1 }, addressId: addressOther, voucherCode: "LAST" }),
      ]);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      const [v] = await db.select().from(s.vouchers);
      expect(v.usageCount).toBe(1);
    });

    it("a used voucher cannot be deleted", async () => {
      const id = await voucher.saveVoucher({ code: "USED", discountType: "FIXED_AMOUNT", discountValue: 1, ...base() });
      await order.createOrder(customer, { buyNow: { productId, productVariantId: variantId, quantity: 1 }, addressId, voucherCode: "USED" });
      await expect(voucher.deleteVoucher(id)).rejects.toThrow("đã có người sử dụng");
    });
  });

  // ---------------- reviews ----------------

  describe("reviews", () => {
    const img = (uid: string) => `https://test.supabase.co/storage/v1/object/public/reviews/${uid}/a.jpg`;

    it("only after delivery, once per product per order, own images only", async () => {
      const pending = await order.createOrder(customer, { buyNow: { productId, productVariantId: variantId, quantity: 1 }, addressId });
      await expect(review.submitReview(customer, { orderId: pending.id, productId, rating: 5 })).rejects.toThrow("sau khi đơn hàng đã giao");

      const o = await placeDelivered(customer, addressId);
      await expect(review.submitReview(other, { orderId: o.id, productId, rating: 5 })).rejects.toThrow("không thuộc về bạn");
      await expect(review.submitReview(customer, { orderId: o.id, productId, rating: 5, images: [img(other)] })).rejects.toThrow();

      await review.submitReview(customer, { orderId: o.id, productId, rating: 4, comment: "Đẹp", images: [img(customer)] });
      await expect(review.submitReview(customer, { orderId: o.id, productId, rating: 5 })).rejects.toThrow("rồi");

      const pub = await review.listProductReviews(productId);
      expect(pub).toMatchObject({ count: 1, average: 4 });
      expect(pub.reviews[0]).toMatchObject({ purchasedSize: "S", images: [img(customer)] });

      await review.toggleReview(pub.reviews[0].id);
      expect((await review.listProductReviews(productId)).count).toBe(0);
    });
  });

  // ---------------- returns ----------------

  describe("returns", () => {
    it("full flow: request within window -> approve -> complete marks order RETURNED + REFUNDED", async () => {
      const o = await placeDelivered(customer, addressId);
      const [delivered] = await db.select().from(s.orders).where(eq(s.orders.id, o.id));
      expect(delivered.deliveredAt).toBeInstanceOf(Date);

      await expect(returns.createReturnRequest(customer, { orderId: o.id, reason: "Khác" })).rejects.toThrow("lý do cụ thể");
      await expect(
        returns.createReturnRequest(customer, { orderId: o.id, reason: "Không vừa size", imagePaths: [`${other}/x.jpg`] }),
      ).rejects.toThrow();

      const rr = await returns.createReturnRequest(customer, { orderId: o.id, reason: "Không vừa size", imagePaths: [`${customer}/x.jpg`] });
      await expect(returns.createReturnRequest(customer, { orderId: o.id, reason: "Không vừa size" })).rejects.toThrow("trước đó");

      await expect(returns.decideReturn(staff, rr.id, "COMPLETE")).rejects.toThrow("đã được duyệt");
      await returns.decideReturn(staff, rr.id, "APPROVE", "Gửi về shop");
      await expect(returns.decideReturn(staff, rr.id, "REJECT")).rejects.toThrow("đã được xử lý");
      const done = await returns.decideReturn(staff, rr.id, "COMPLETE");
      expect(done.title).toBe("Hoàn tiền thành công");

      const [after] = await db.select().from(s.orders).where(eq(s.orders.id, o.id));
      expect(after).toMatchObject({ status: "RETURNED", paymentStatus: "REFUNDED" });
    });

    it("rejects after the return window", async () => {
      const o = await placeDelivered(customer, addressId);
      await db.update(s.orders).set({ deliveredAt: new Date(Date.now() - 25 * 3600_000) }).where(eq(s.orders.id, o.id));
      await expect(returns.createReturnRequest(customer, { orderId: o.id, reason: "Không vừa size" })).rejects.toThrow("quá thời hạn 24 giờ");
    });
  });

  // ---------------- back in stock ----------------

  it("back-in-stock: subscribers are notified once when the variant is restocked", async () => {
    await db.update(s.productVariants).set({ stockQuantity: 0 }).where(eq(s.productVariants.id, variantId));
    await stock.registerStockNotification("Fan@Mail.com", productId, variantId);
    await stock.registerStockNotification("fan@mail.com", productId, variantId); // de-duplicated
    expect(await stock.notifyBackInStockForProduct(productId)).toBe(0); // still out of stock

    await db.update(s.productVariants).set({ stockQuantity: 3 }).where(eq(s.productVariants.id, variantId));
    expect(await stock.notifyBackInStockForProduct(productId)).toBe(1);
    expect(await stock.notifyBackInStockForProduct(productId)).toBe(0);
    const [n] = await db.select().from(s.stockNotifications);
    expect(n).toMatchObject({ email: "fan@mail.com", status: "NOTIFIED" });
  });

  // ---------------- revenue ----------------

  it("revenue: totals, cost snapshot, profit and daily series", async () => {
    await placeDelivered(customer, addressId, 1); // 400k + 30k ship, cost 150k
    await placeDelivered(customer, addressId, 2); // 800k, free ship, cost 300k
    await order.createOrder(customer, { buyNow: { productId, productVariantId: variantId, quantity: 1 }, addressId }); // pending: excluded

    // Changing today's cost price must not change history.
    await db.update(s.productVariants).set({ costPrice: 999_999 });

    const today = vnToday();
    const range = { from: today, to: today, status: "DELIVERED" as const };
    const sum = await revenue.revenueSummary(range);
    expect(sum).toMatchObject({ revenue: 1_230_000, orders: 2, cost: 450_000, profit: 780_000, itemsMissingCost: 0 });
    expect(sum.margin).toBeCloseTo(63.41, 1);

    const series = await revenue.revenueSeries(range, "day");
    expect(series).toEqual([{ period: today, revenue: 1_230_000, profit: 780_000, orders: 2 }]);

    const byProduct = await revenue.revenueByProduct(range);
    expect(byProduct).toEqual([expect.objectContaining({ name: "Váy lụa", quantity: 3, revenue: 1_200_000, cost: 450_000, profit: 750_000 })]);

    const week = await revenue.revenueSeries({ ...range, from: new Date(Date.now() - 6 * day).toISOString().slice(0, 10) }, "day");
    expect(week.length).toBeGreaterThanOrEqual(7);
    expect(week.reduce((t, p) => t + p.revenue, 0)).toBe(1_230_000);
  });
});
