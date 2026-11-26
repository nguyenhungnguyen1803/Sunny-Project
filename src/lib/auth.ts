import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { createClient } from "@/lib/supabase/server";

export type Role = (typeof profiles.$inferSelect)["role"];
export type Profile = typeof profiles.$inferSelect;

/**
 * The signed-in user's profile, or null. Cached per request.
 * Replaces Sunny's CustomUserDetailsService + SecurityContext lookups.
 */
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  // Session checks compare token expiry with the clock: always a request-time read.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId)).limit(1);
  if (!profile || !profile.isActive) return null;
  return profile;
});

/** Use in pages / layouts: redirects instead of throwing. */
export async function requirePageRole(...roles: Role[]): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (roles.length && !roles.includes(profile.role)) redirect("/");
  return profile;
}

export class AuthError extends Error {
  constructor(
    message: string,
    public status: 401 | 403,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

/**
 * Use in Server Functions / Route Handlers / services.
 * Equivalent of Spring's @PreAuthorize("hasRole(...)").
 */
export async function requireRole(...roles: Role[]): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) throw new AuthError("Chưa đăng nhập", 401);
  if (roles.length && !roles.includes(profile.role)) throw new AuthError("Không có quyền", 403);
  return profile;
}
