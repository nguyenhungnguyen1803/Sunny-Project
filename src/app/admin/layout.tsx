import type { Metadata } from "next";
import { and, count, eq, isNull } from "drizzle-orm";
import { Suspense } from "react";
import { AdminShell, type AdminCounts } from "@/components/admin-shell";
import { db } from "@/db";
import { orders, returnRequests, reviews } from "@/db/schema";
import { getCurrentProfile } from "@/lib/auth";
import { AdminBell } from "./admin-bell";

export const metadata: Metadata = { title: { default: "Quản lý", template: "%s | Quản lý SEAME" }, robots: { index: false } };

/** Work waiting for staff, shown next to the menu. Only computed for staff. */
async function loadCounts(): Promise<AdminCounts> {
  const me = await getCurrentProfile();
  if (!me || (me.role !== "ADMIN" && me.role !== "STAFF")) return {};
  const [[o], [r], [v]] = await Promise.all([
    db.select({ n: count() }).from(orders).where(eq(orders.status, "PENDING")),
    db.select({ n: count() }).from(returnRequests).where(eq(returnRequests.status, "PENDING")),
    db.select({ n: count() }).from(reviews).where(and(eq(reviews.isActive, true), isNull(reviews.adminReply))),
  ]);
  return { orders: o.n, returns: r.n, reviews: v.n };
}

/**
 * Admin frame. Every admin page still calls requirePageRole(...) itself, so a
 * customer who types /admin is redirected before any data is read.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminShell
      counts={loadCounts()}
      topRight={
        <Suspense fallback={null}>
          <AdminBell />
        </Suspense>
      }
    >
      {children}
    </AdminShell>
  );
}
