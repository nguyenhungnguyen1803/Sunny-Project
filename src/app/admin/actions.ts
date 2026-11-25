"use server";
import { refresh } from "next/cache";
import { z } from "zod";
import { orderStatus, paymentStatus } from "@/db/schema";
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

/**
 * Admin Server Functions. Catalog = ADMIN only; orders = ADMIN or STAFF
 * (same split as Sunny's AdminController vs StaffController).
 */
const id = z.number().int().positive();

export async function saveProductAction(input: ProductInput, productId?: number) {
  return runAction(async () => {
    await requireRole("ADMIN");
    const savedId = await saveProduct(input, productId == null ? undefined : id.parse(productId));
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
    await updateOrderStatus(
      me.id,
      id.parse(orderId),
      z.enum(orderStatus.enumValues).parse(status),
      newPaymentStatus ? z.enum(paymentStatus.enumValues).parse(newPaymentStatus) : undefined,
    );
    refresh();
  });
}
