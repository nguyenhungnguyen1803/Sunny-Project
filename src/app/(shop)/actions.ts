"use server";
import { eq } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { runAction } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import { deleteAddress, saveAddress, type AddressInput } from "@/services/address";
import { addToCart, removeFromCart, updateCartQuantity, updateCartVariant } from "@/services/cart";
import { listProductsByIds } from "@/services/catalog";
import { cancelMyOrder, createOrder, type CreateOrderInput } from "@/services/order";

/**
 * Server Functions for the storefront. Each one re-checks the session itself;
 * never trust ids coming from the browser for ownership.
 */

const id = z.number().int().positive();

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ---------- cart ----------

export async function addToCartAction(productId: number, variantId: number | null, quantity: number) {
  return runAction(async () => {
    const me = await requireRole();
    await addToCart(me.id, id.parse(productId), variantId == null ? null : id.parse(variantId), z.number().int().min(1).max(99).parse(quantity));
    refresh();
  });
}

export async function updateCartQuantityAction(cartItemId: number, quantity: number) {
  return runAction(async () => {
    const me = await requireRole();
    await updateCartQuantity(me.id, id.parse(cartItemId), z.number().int().min(1).max(99).parse(quantity));
    refresh();
  });
}

export async function updateCartVariantAction(cartItemId: number, variantId: number) {
  return runAction(async () => {
    const me = await requireRole();
    await updateCartVariant(me.id, id.parse(cartItemId), id.parse(variantId));
    refresh();
  });
}

export async function removeFromCartAction(cartItemIds: number[]) {
  return runAction(async () => {
    const me = await requireRole();
    await removeFromCart(me.id, z.array(id).parse(cartItemIds));
    refresh();
  });
}

// ---------- wishlist (ids live in localStorage, like Sunny) ----------

export async function getWishlistProductsAction(ids: number[]) {
  return listProductsByIds(z.array(id).max(100).parse(ids));
}

// ---------- checkout / orders ----------

export async function placeOrderAction(input: CreateOrderInput) {
  return runAction(async () => {
    const me = await requireRole();
    const order = await createOrder(me.id, input);
    revalidatePath("/account/orders");
    return { orderNumber: order.orderNumber };
  });
}

export async function cancelOrderAction(orderId: number, reason: string) {
  return runAction(async () => {
    const me = await requireRole();
    await cancelMyOrder(me.id, id.parse(orderId), z.string().trim().max(500).parse(reason));
    refresh();
  });
}

// ---------- addresses ----------

export async function saveAddressAction(input: AddressInput, addressId?: number) {
  return runAction(async () => {
    const me = await requireRole();
    const savedId = await saveAddress(me.id, input, addressId == null ? undefined : id.parse(addressId));
    refresh();
    return savedId;
  });
}

export async function deleteAddressAction(addressId: number) {
  return runAction(async () => {
    const me = await requireRole();
    await deleteAddress(me.id, id.parse(addressId));
    refresh();
  });
}

// ---------- profile ----------

const profileInput = z.object({
  firstName: z.string().trim().min(1, "Nhập tên").max(50),
  lastName: z.string().trim().min(1, "Nhập họ").max(50),
  phone: z
    .string()
    .trim()
    .regex(/^((0|\+84)\d{9,10})?$/, "Số điện thoại không hợp lệ"),
});

export async function updateProfileAction(input: z.input<typeof profileInput>) {
  return runAction(async () => {
    const me = await requireRole();
    const data = profileInput.parse(input);
    await db
      .update(profiles)
      .set({ firstName: data.firstName, lastName: data.lastName, phone: data.phone || null })
      .where(eq(profiles.id, me.id));
    refresh();
  });
}
