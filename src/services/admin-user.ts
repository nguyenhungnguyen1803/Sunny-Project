import "server-only";
import { and, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { orders, profiles } from "@/db/schema";
import { AppError } from "@/lib/errors";
import type { Role } from "@/lib/auth";

export type UserFilters = { search?: string; role?: Role; status?: "active" | "locked"; page?: number; pageSize?: number };

/** Admin user list with order count + total spent (delivered orders). Callers must check ADMIN. */
export async function adminListUsers(f: UserFilters = {}) {
  const pageSize = f.pageSize ?? 20;
  const page = Math.max(1, f.page ?? 1);
  const where: SQL[] = [];
  if (f.role) where.push(eq(profiles.role, f.role));
  if (f.status) where.push(eq(profiles.isActive, f.status === "active"));
  if (f.search?.trim()) {
    const q = `%${f.search.trim()}%`;
    where.push(
      or(
        ilike(profiles.email, q),
        ilike(profiles.phone, q),
        ilike(profiles.firstName, q),
        ilike(profiles.lastName, q),
        ilike(sql`coalesce(${profiles.lastName}, '') || ' ' || coalesce(${profiles.firstName}, '')`, q),
      )!,
    );
  }
  const cond = where.length ? and(...where) : undefined;

  const orderStats = db
    .select({
      userId: orders.userId,
      orderCount: count().as("order_count"),
      spent: sql<number>`coalesce(sum(case when ${orders.status} = 'DELIVERED' then ${orders.totalAmount} else 0 end), 0)`.mapWith(Number).as("spent"),
    })
    .from(orders)
    .groupBy(orders.userId)
    .as("os");

  const [rows, [{ total }], byRole, [{ locked }]] = await Promise.all([
    db
      .select({
        id: profiles.id,
        email: profiles.email,
        firstName: profiles.firstName,
        lastName: profiles.lastName,
        phone: profiles.phone,
        role: profiles.role,
        isActive: profiles.isActive,
        createdAt: profiles.createdAt,
        lastLoginAt: profiles.lastLoginAt,
        orderCount: sql<number>`coalesce(${orderStats.orderCount}, 0)`.mapWith(Number),
        spent: sql<number>`coalesce(${orderStats.spent}, 0)`.mapWith(Number),
      })
      .from(profiles)
      .leftJoin(orderStats, eq(orderStats.userId, profiles.id))
      .where(cond)
      .orderBy(desc(profiles.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: count() }).from(profiles).where(cond),
    db.select({ role: profiles.role, n: count() }).from(profiles).groupBy(profiles.role),
    db.select({ locked: count() }).from(profiles).where(eq(profiles.isActive, false)),
  ]);

  const countByRole = Object.fromEntries(byRole.map((r) => [r.role, r.n])) as Partial<Record<Role, number>>;
  return { rows, total, page, pageSize, countByRole, locked };
}

export type AdminUserRow = Awaited<ReturnType<typeof adminListUsers>>["rows"][number];

/**
 * Change a user's role or lock/unlock them. Rules: nobody edits themselves
 * (no self-lockout), and the last active ADMIN can't be demoted or locked.
 */
export async function adminUpdateUser(actorId: string, userId: string, patch: { role?: Role; isActive?: boolean }) {
  if (actorId === userId) throw new AppError("Bạn không thể tự đổi vai trò hoặc khoá tài khoản của chính mình.");
  const [target] = await db.select({ role: profiles.role, isActive: profiles.isActive }).from(profiles).where(eq(profiles.id, userId)).limit(1);
  if (!target) throw new AppError("Không tìm thấy người dùng.");

  const losesAdmin = target.role === "ADMIN" && target.isActive && ((patch.role && patch.role !== "ADMIN") || patch.isActive === false);
  if (losesAdmin) {
    const [{ n }] = await db.select({ n: count() }).from(profiles).where(and(eq(profiles.role, "ADMIN"), eq(profiles.isActive, true)));
    if (n <= 1) throw new AppError("Phải còn ít nhất một quản trị viên đang hoạt động.");
  }

  await db
    .update(profiles)
    .set({ ...(patch.role && { role: patch.role }), ...(patch.isActive !== undefined && { isActive: patch.isActive }), updatedAt: new Date() })
    .where(eq(profiles.id, userId));
}
