import "server-only";
import { and, count, desc, eq, ilike, ne, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { orders, profiles, vouchers, voucherUsages } from "@/db/schema";
import { AppError } from "@/lib/errors";

/** Ported from Sunny's VoucherService. */

export type Voucher = typeof vouchers.$inferSelect;
type Exec = Pick<typeof db, "select">;

/** Throws AppError with Sunny's messages when the voucher can't be used. */
export async function validateVoucher(v: Voucher, subtotal: number, userId: string | null, exec: Exec = db) {
  if (!v.isActive) throw new AppError("Voucher này đã bị vô hiệu hóa!");
  const now = new Date();
  if (now < v.startDate) throw new AppError("Voucher chưa đến thời gian áp dụng!");
  if (now > v.endDate) throw new AppError("Voucher đã hết hạn sử dụng!");
  if (v.usageLimit != null && v.usageCount >= v.usageLimit) throw new AppError("Voucher đã hết lượt sử dụng!");
  if (subtotal < v.minOrderAmount) {
    throw new AppError("Đơn hàng chưa đạt giá trị tối thiểu để áp dụng voucher!");
  }
  if (userId && v.perUserLimit != null) {
    const [{ n }] = await exec
      .select({ n: count() })
      .from(voucherUsages)
      .where(and(eq(voucherUsages.voucherId, v.id), eq(voucherUsages.userId, userId)));
    if (n >= v.perUserLimit) throw new AppError("Bạn đã hết lượt sử dụng voucher này!");
  }
}

/** Discount on the subtotal, capped by maxDiscountAmount and by the subtotal itself. */
export function calculateDiscount(v: Pick<Voucher, "discountType" | "discountValue" | "maxDiscountAmount">, subtotal: number) {
  let discount =
    v.discountType === "PERCENTAGE" ? Math.round((subtotal * v.discountValue) / 100) : v.discountValue;
  if (v.discountType === "PERCENTAGE" && v.maxDiscountAmount != null) {
    discount = Math.min(discount, v.maxDiscountAmount);
  }
  return Math.max(0, Math.min(discount, subtotal));
}

export function normalizeCode(code: string) {
  return code.trim().toUpperCase();
}

export async function findVoucherByCode(code: string) {
  const [v] = await db.select().from(vouchers).where(eq(vouchers.code, normalizeCode(code)));
  return v ?? null;
}

/** Checkout preview (Sunny: POST /api/vouchers/apply). The order re-validates under a row lock. */
export async function previewVoucher(code: string, subtotal: number, userId: string) {
  const v = await findVoucherByCode(code);
  if (!v) throw new AppError("Mã voucher không hợp lệ!");
  await validateVoucher(v, subtotal, userId);
  return { code: v.code, description: v.description, discount: calculateDiscount(v, subtotal) };
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

const optionalNumber = z
  .union([z.literal(""), z.null(), z.coerce.number().min(0)])
  .optional()
  .transform((v) => (v === "" || v == null ? null : v));

export const voucherInput = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Mã tối thiểu 3 ký tự")
      .max(50)
      .regex(/^[A-Za-z0-9_-]+$/, "Mã chỉ gồm chữ, số, - và _")
      .transform(normalizeCode),
    description: z.string().trim().max(500).optional().or(z.literal("")),
    discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]),
    discountValue: z.coerce.number().positive("Giá trị giảm phải lớn hơn 0"),
    minOrderAmount: z.coerce.number().min(0).default(0),
    maxDiscountAmount: optionalNumber,
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    usageLimit: optionalNumber,
    perUserLimit: optionalNumber,
    isActive: z.boolean().default(true),
  })
  .refine((v) => v.endDate > v.startDate, { message: "Ngày kết thúc phải sau ngày bắt đầu", path: ["endDate"] })
  .refine((v) => v.discountType !== "PERCENTAGE" || v.discountValue <= 100, {
    message: "Phần trăm giảm tối đa 100",
    path: ["discountValue"],
  });
export type VoucherInput = z.input<typeof voucherInput>;

export type VoucherState = "OFF" | "UPCOMING" | "EXPIRED" | "USED_UP" | "RUNNING";

export function voucherState(v: Voucher, now = new Date()): VoucherState {
  if (!v.isActive) return "OFF";
  if (now < v.startDate) return "UPCOMING";
  if (now > v.endDate) return "EXPIRED";
  if (v.usageLimit != null && v.usageCount >= v.usageLimit) return "USED_UP";
  return "RUNNING";
}

export async function adminListVouchers(search?: string) {
  const q = search?.trim();
  const rows = await db
    .select()
    .from(vouchers)
    .where(q ? or(ilike(vouchers.code, `%${q}%`), ilike(vouchers.description, `%${q}%`)) : undefined)
    .orderBy(desc(vouchers.createdAt));
  const now = new Date();
  return rows.map((v) => ({ ...v, state: voucherState(v, now) }));
}

export async function adminGetVoucher(id: number) {
  const [v] = await db.select().from(vouchers).where(eq(vouchers.id, id));
  return v ?? null;
}

export async function saveVoucher(raw: VoucherInput, id?: number) {
  const data = voucherInput.parse(raw);
  const [dup] = await db
    .select({ id: vouchers.id })
    .from(vouchers)
    .where(and(eq(vouchers.code, data.code), id != null ? ne(vouchers.id, id) : undefined));
  if (dup) throw new AppError(`Mã voucher đã tồn tại: ${data.code}`);

  const values = {
    ...data,
    description: data.description || null,
    maxDiscountAmount: data.discountType === "PERCENTAGE" ? data.maxDiscountAmount : null,
    usageLimit: data.usageLimit == null ? null : Math.floor(data.usageLimit),
    // Sunny: empty -> 1 use per customer.
    perUserLimit: data.perUserLimit == null ? 1 : Math.max(1, Math.floor(data.perUserLimit)),
  };
  if (id != null) {
    const [row] = await db.update(vouchers).set(values).where(eq(vouchers.id, id)).returning({ id: vouchers.id });
    if (!row) throw new AppError("Voucher không tồn tại");
    return row.id;
  }
  const [row] = await db.insert(vouchers).values(values).returning({ id: vouchers.id });
  return row.id;
}

export async function toggleVoucher(id: number) {
  await db.update(vouchers).set({ isActive: sql`not ${vouchers.isActive}` }).where(eq(vouchers.id, id));
}

export async function deleteVoucher(id: number) {
  const [{ n }] = await db.select({ n: count() }).from(orders).where(eq(orders.voucherId, id));
  if (n > 0) throw new AppError("Không thể xóa voucher đã có người sử dụng!");
  await db.delete(vouchers).where(eq(vouchers.id, id));
}

/** Orders that used the voucher (Sunny: getVoucherUsage). */
export async function voucherUsage(id: number) {
  return db
    .select({
      orderId: orders.id,
      orderNumber: orders.orderNumber,
      email: profiles.email,
      firstName: profiles.firstName,
      lastName: profiles.lastName,
      createdAt: orders.createdAt,
      totalAmount: orders.totalAmount,
      discountAmount: orders.discountAmount,
      status: orders.status,
    })
    .from(orders)
    .innerJoin(profiles, eq(profiles.id, orders.userId))
    .where(eq(orders.voucherId, id))
    .orderBy(desc(orders.createdAt));
}
