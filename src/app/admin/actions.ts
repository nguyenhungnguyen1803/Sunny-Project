"use server";
import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { orderStatus, paymentStatus, profiles } from "@/db/schema";
import { setConfigValues } from "@/services/config";
import { sendOrderStatusUpdate, sendReturnUpdate } from "@/services/email";
import { decideReturn } from "@/services/return-request";
import { replyReview, toggleReview } from "@/services/review";
import { notifyBackInStockForOrder, notifyBackInStockForProduct } from "@/services/stock-notification";
import { deleteVoucher, saveVoucher, toggleVoucher, type VoucherInput } from "@/services/voucher";
import { requireRole } from "@/lib/auth";
import { runAction } from "@/lib/errors";
import {
  deleteCategory,
  deleteProduct,
  saveCategory,
  saveProduct,
  type CategoryInput,
  type ProductInput,
} from "@/services/admin-catalog";
import { updateOrderStatus } from "@/services/order";
import { adminUpdateUser } from "@/services/admin-user";

/**
 * Admin Server Functions. Catalog = ADMIN only; orders = ADMIN or STAFF
 * (same split as Sunny's AdminController vs StaffController).
 */
const id = z.number().int().positive();

export async function saveProductAction(input: ProductInput, productId?: number) {
  return runAction(async () => {
    await requireRole("ADMIN");
    const savedId = await saveProduct(input, productId == null ? undefined : id.parse(productId));
    // Restocked items -> email everyone who asked to be notified (Sunny: StockNotificationService).
    after(() => notifyBackInStockForProduct(savedId));
    refresh();
    return savedId;
  });
}

export async function deleteProductAction(productId: number) {
  return runAction(async () => {
    await requireRole("ADMIN");
    const result = await deleteProduct(id.parse(productId));
    refresh();
    return result;
  });
}

export async function saveCategoryAction(input: CategoryInput, categoryId?: number) {
  return runAction(async () => {
    await requireRole("ADMIN");
    const savedId = await saveCategory(input, categoryId == null ? undefined : id.parse(categoryId));
    refresh();
    return savedId;
  });
}

export async function deleteCategoryAction(categoryId: number) {
  return runAction(async () => {
    await requireRole("ADMIN");
    await deleteCategory(id.parse(categoryId));
    refresh();
  });
}

export async function updateOrderStatusAction(
  orderId: number,
  status: string,
  newPaymentStatus?: string,
) {
  return runAction(async () => {
    const me = await requireRole("ADMIN", "STAFF");
    const { statusChanged, order, restocked } = await updateOrderStatus(
      me.id,
      id.parse(orderId),
      z.enum(orderStatus.enumValues).parse(status),
      newPaymentStatus ? z.enum(paymentStatus.enumValues).parse(newPaymentStatus) : undefined,
    );
    if (statusChanged) {
      after(async () => {
        const [customer] = await db.select().from(profiles).where(eq(profiles.id, order.userId));
        if (customer) {
          await sendOrderStatusUpdate(customer.email, customer.firstName || customer.email, order.orderNumber, order.status);
        }
        if (restocked) await notifyBackInStockForOrder(order.id);
      });
    }
    refresh();
  });
}

// ---------- reviews (ADMIN / STAFF) ----------

export async function replyReviewAction(reviewId: number, reply: string) {
  return runAction(async () => {
    await requireRole("ADMIN", "STAFF");
    await replyReview(id.parse(reviewId), reply);
    refresh();
  });
}

export async function toggleReviewAction(reviewId: number) {
  return runAction(async () => {
    await requireRole("ADMIN", "STAFF");
    await toggleReview(id.parse(reviewId));
    refresh();
  });
}

// ---------- returns (ADMIN / STAFF) ----------

export async function decideReturnAction(requestId: number, decision: "APPROVE" | "REJECT" | "COMPLETE", note?: string) {
  return runAction(async () => {
    const me = await requireRole("ADMIN", "STAFF");
    const r = await decideReturn(me.id, id.parse(requestId), z.enum(["APPROVE", "REJECT", "COMPLETE"]).parse(decision), note);
    after(async () => {
      const [customer] = await db.select().from(profiles).where(eq(profiles.id, r.userId));
      if (customer) await sendReturnUpdate(customer.email, customer.firstName || customer.email, r.orderNumber, r.title, r.message);
    });
    refresh();
  });
}

// ---------- settings (ADMIN) ----------

export async function saveSettingsAction(values: { group: string; key: string; value: string }[]) {
  return runAction(async () => {
    await requireRole("ADMIN");
    const parsed = z
      .array(z.object({ group: z.string().max(50), key: z.string().max(100), value: z.string().max(5000) }))
      .max(100)
      .parse(values);
    await setConfigValues(parsed);
    refresh();
  });
}

// ---------- vouchers ----------

export async function saveVoucherAction(input: VoucherInput, voucherId?: number) {
  return runAction(async () => {
    await requireRole("ADMIN");
    const savedId = await saveVoucher(input, voucherId == null ? undefined : id.parse(voucherId));
    refresh();
    return savedId;
  });
}

export async function toggleVoucherAction(voucherId: number) {
  return runAction(async () => {
    await requireRole("ADMIN");
    await toggleVoucher(id.parse(voucherId));
    refresh();
  });
}

export async function deleteVoucherAction(voucherId: number) {
  return runAction(async () => {
    await requireRole("ADMIN");
    await deleteVoucher(id.parse(voucherId));
    refresh();
  });
}

// ---------- users (ADMIN only) ----------

const userPatch = z.object({
  role: z.enum(["CUSTOMER", "STAFF", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});

export async function updateUserAction(userId: string, patch: { role?: "CUSTOMER" | "STAFF" | "ADMIN"; isActive?: boolean }) {
  return runAction(async () => {
    const me = await requireRole("ADMIN");
    await adminUpdateUser(me.id, z.string().uuid().parse(userId), userPatch.parse(patch));
    refresh();
  });
}
