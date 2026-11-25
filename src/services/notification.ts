import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { notifications, profiles } from "@/db/schema";

type Executor = Pick<typeof db, "insert" | "select">;

type NewNotification = { title: string; message: string; type: string; targetUrl?: string };

/** Ported from NotificationServiceImpl. Pass `tx` to write inside a transaction. */
export async function createNotification(userId: string, n: NewNotification, exec: Executor = db) {
  await exec.insert(notifications).values({ userId, ...n });
}

export async function notifyStaff(n: NewNotification, exec: Executor = db) {
  const staff = await exec
    .select({ id: profiles.id })
    .from(profiles)
    .where(and(inArray(profiles.role, ["ADMIN", "STAFF"]), eq(profiles.isActive, true)));
  if (!staff.length) return;
  await exec.insert(notifications).values(staff.map((s) => ({ userId: s.id, ...n })));
}

export async function listNotifications(userId: string, limit = 20) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function markNotificationsRead(userId: string) {
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
}
