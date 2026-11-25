import "server-only";
import { and, desc, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { AppError } from "@/lib/errors";

export const addressInput = z.object({
  label: z.string().trim().max(50).optional().or(z.literal("")),
  recipientName: z.string().trim().min(1, "Nhập tên người nhận").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^(0|\+84)\d{9,10}$/, "Số điện thoại không hợp lệ"),
  addressLine1: z.string().trim().min(1, "Nhập số nhà, tên đường").max(255),
  addressLine2: z.string().trim().max(255).optional().or(z.literal("")), // phường / xã
  state: z.string().trim().max(100).optional().or(z.literal("")), // quận / huyện
  city: z.string().trim().min(1, "Nhập tỉnh / thành phố").max(100),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressInput>;
export type Address = typeof addresses.$inferSelect;

export async function listAddresses(userId: string) {
  return db
    .select()
    .from(addresses)
    .where(eq(addresses.userId, userId))
    .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));
}

export async function getOwnAddress(userId: string, id: number) {
  const [row] = await db
    .select()
    .from(addresses)
    .where(and(eq(addresses.id, id), eq(addresses.userId, userId)));
  if (!row) throw new AppError("Địa chỉ không thuộc tài khoản của bạn");
  return row;
}

export async function saveAddress(userId: string, input: AddressInput, id?: number) {
  const data = addressInput.parse(input);
  return db.transaction(async (tx) => {
    const existing = await tx.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, userId));
    // The first address is always the default.
    const makeDefault = data.isDefault || existing.length === 0 || (id != null && existing.length === 1);
    const values = {
      label: data.label || null,
      recipientName: data.recipientName,
      phone: data.phone,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2 || null,
      state: data.state || null,
      city: data.city,
      isDefault: makeDefault,
    };

    let savedId: number;
    if (id != null) {
      const [row] = await tx
        .update(addresses)
        .set(values)
        .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
        .returning({ id: addresses.id });
      if (!row) throw new AppError("Không tìm thấy địa chỉ");
      savedId = row.id;
    } else {
      const [row] = await tx.insert(addresses).values({ ...values, userId }).returning({ id: addresses.id });
      savedId = row.id;
    }

    if (makeDefault) {
      await tx
        .update(addresses)
        .set({ isDefault: false })
        .where(and(eq(addresses.userId, userId), ne(addresses.id, savedId)));
    }
    return savedId;
  });
}

export async function deleteAddress(userId: string, id: number) {
  await db.delete(addresses).where(and(eq(addresses.id, id), eq(addresses.userId, userId)));
}

/**
 * Like Sunny's OrderServiceImpl.formatAddress, but in Vietnamese order:
 * số nhà/đường, phường/xã, quận/huyện, tỉnh/thành, quốc gia.
 */
export function formatAddress(a: Pick<Address, "addressLine1" | "addressLine2" | "state" | "city" | "country" | "postalCode">) {
  let s = a.addressLine1;
  if (a.addressLine2) s += `, ${a.addressLine2}`;
  if (a.state) s += `, ${a.state}`;
  if (a.city) s += `, ${a.city}`;
  if (a.country) s += `, ${a.country}`;
  if (a.postalCode) s += ` - ${a.postalCode}`;
  return s;
}
