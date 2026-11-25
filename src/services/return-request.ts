import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { orders, returnRequests } from "@/db/schema";
import { AppError } from "@/lib/errors";
import { getConfigValue } from "./config";
import { createNotification, notifyStaff } from "./notification";

/** Ported from Sunny's ReturnRequestServiceImpl. */

export const RETURN_REASONS = [
  "Sản phẩm bị lỗi / hư hỏng",
  "Giao sai sản phẩm / size / màu",
  "Sản phẩm không giống mô tả",
  "Không vừa size",
  "Khác",
] as const;

export const returnInput = z
  .object({
    orderId: z.number().int().positive(),
    reason: z.string().trim().min(1, "Vui lòng chọn lý do trả hàng!"),
    customReason: z.string().trim().max(1000).optional().or(z.literal("")),
    imagePaths: z.array(z.string()).max(5, "Tối đa 5 ảnh").default([]),
  })
  .refine((v) => v.reason !== "Khác" || !!v.customReason, {
    message: "Vui lòng nhập lý do cụ thể!",
    path: ["customReason"],
  });
export type ReturnInput = z.input<typeof returnInput>;

export async function returnWindowHours() {
  return Number(await getConfigValue("returns", "windowHours", "24")) || 24;
}

/** When the customer can still ask for a return (null = not eligible). */
export function returnDeadline(order: { status: string; deliveredAt: Date | null; updatedAt: Date }, hours: number) {
  if (order.status !== "DELIVERED") return null;
  const deliveredAt = order.deliveredAt ?? order.updatedAt;
  return new Date(deliveredAt.getTime() + hours * 3600_000);
}

/** The deadline if a return can still be requested right now, else null. */
export function openReturnDeadline(order: { status: string; deliveredAt: Date | null; updatedAt: Date }, hours: number) {
  const deadline = returnDeadline(order, hours);
  return deadline && deadline > new Date() ? deadline : null;
}

export async function createReturnRequest(userId: string, raw: ReturnInput) {
  const data = returnInput.parse(raw);
  // Paths must be inside the user's own folder of the private `returns` bucket.
  const paths = z
    .array(z.string().regex(new RegExp(`^${userId}/[\\w-]+\\.(jpg|jpeg|png|webp)$`), "Ảnh không hợp lệ"))
    .parse(data.imagePaths);

  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, data.orderId)).for("update");
    if (!order) throw new AppError("Không tìm thấy đơn hàng!");
    if (order.userId !== userId) throw new AppError("Bạn không có quyền thực hiện thao tác này!");
    if (order.status !== "DELIVERED") throw new AppError("Chỉ có thể yêu cầu trả hàng cho đơn hàng đã giao!");

    const hours = await returnWindowHours();
    const deadline = returnDeadline(order, hours)!;
    if (new Date() > deadline) throw new AppError(`Đã quá thời hạn ${hours} giờ để yêu cầu trả hàng!`);

    const [existing] = await tx.select({ id: returnRequests.id }).from(returnRequests).where(eq(returnRequests.orderId, order.id));
    if (existing) throw new AppError("Đơn hàng này đã có yêu cầu trả hàng/hoàn tiền trước đó!");

    const [rr] = await tx
      .insert(returnRequests)
      .values({
        orderId: order.id,
        userId,
        reason: data.reason,
        customReason: data.customReason || null,
        imageUrls: paths,
      })
      .returning();

    const shown = data.reason === "Khác" && data.customReason ? data.customReason : data.reason;
    await notifyStaff(
      {
        title: "Yêu cầu trả hàng mới",
        message: `Yêu cầu trả hàng đơn #${order.orderNumber}. Lý do: ${shown}`,
        type: "RETURN_REQUEST",
        targetUrl: "/admin/returns",
      },
      tx,
    );
    return rr;
  });
}

export async function getReturnForOrder(userId: string, orderId: number) {
  const [rr] = await db
    .select()
    .from(returnRequests)
    .where(and(eq(returnRequests.orderId, orderId), eq(returnRequests.userId, userId)));
  return rr ?? null;
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function adminListReturns(status?: (typeof returnRequests.$inferSelect)["status"]) {
  return db.query.returnRequests.findMany({
    where: status ? eq(returnRequests.status, status) : undefined,
    orderBy: [desc(returnRequests.createdAt)],
    limit: 200,
  });
}

export async function adminReturnDetails(ids: number[]) {
  if (!ids.length) return [];
  return db.query.orders.findMany({
    where: (o, { inArray }) => inArray(o.id, ids),
    columns: { id: true, orderNumber: true, totalAmount: true, paymentMethod: true, shippingName: true, shippingPhone: true },
    with: { items: { columns: { productName: true, size: true, color: true, quantity: true } } },
  });
}

type Decision = "APPROVE" | "REJECT" | "COMPLETE";

const MESSAGES: Record<Decision, { title: string; message: (orderNumber: string, note: string | null) => string; type: string }> = {
  APPROVE: {
    title: "Yêu cầu trả hàng được duyệt",
    message: (n) => `Yêu cầu trả hàng của đơn #${n} đã được duyệt. Vui lòng hoàn trả hàng theo hướng dẫn.`,
    type: "RETURN_APPROVED",
  },
  REJECT: {
    title: "Yêu cầu trả hàng bị từ chối",
    message: (n, note) => `Yêu cầu trả hàng của đơn #${n} đã bị từ chối. Lý do: ${note || "Không đủ điều kiện"}`,
    type: "RETURN_REJECTED",
  },
  COMPLETE: {
    title: "Hoàn tiền thành công",
    message: (n) =>
      `Yêu cầu trả hàng/hoàn tiền của đơn #${n} đã hoàn tất. Tiền sẽ được hoàn về tài khoản của bạn trong 3-5 ngày làm việc.`,
    type: "RETURN_COMPLETED",
  },
};

/**
 * PENDING -> APPROVED | REJECTED, then APPROVED -> COMPLETED.
 * Completing marks the order RETURNED + REFUNDED (same as Sunny; stock is not
 * touched automatically, the shop checks the returned goods first).
 */
export async function decideReturn(staffId: string, requestId: number, decision: Decision, adminNote?: string) {
  const note = z.string().trim().max(1000).optional().parse(adminNote) || null;
  return db.transaction(async (tx) => {
    const [rr] = await tx.select().from(returnRequests).where(eq(returnRequests.id, requestId)).for("update");
    if (!rr) throw new AppError("Không tìm thấy yêu cầu trả hàng!");
    if (decision === "COMPLETE" ? rr.status !== "APPROVED" : rr.status !== "PENDING") {
      throw new AppError(decision === "COMPLETE" ? "Chỉ có thể hoàn thành yêu cầu đã được duyệt!" : "Yêu cầu này đã được xử lý!");
    }
    const status = decision === "APPROVE" ? "APPROVED" : decision === "REJECT" ? "REJECTED" : "COMPLETED";
    await tx
      .update(returnRequests)
      .set({ status, adminNote: decision === "COMPLETE" ? rr.adminNote : note, reviewedBy: staffId, reviewedAt: new Date() })
      .where(eq(returnRequests.id, rr.id));

    const [order] = await tx.select().from(orders).where(eq(orders.id, rr.orderId));
    if (decision === "COMPLETE") {
      await tx.update(orders).set({ status: "RETURNED", paymentStatus: "REFUNDED" }).where(eq(orders.id, order.id));
    }
    const m = MESSAGES[decision];
    const message = m.message(order.orderNumber, note);
    await createNotification(
      rr.userId,
      { title: m.title, message, type: m.type, targetUrl: `/account/orders/${order.orderNumber}` },
      tx,
    );
    return { userId: rr.userId, orderNumber: order.orderNumber, title: m.title, message };
  });
}
