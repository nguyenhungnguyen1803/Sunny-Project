import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Server-side Postgres connection (Drizzle). Use this for business logic and
 * anything that needs a transaction (`db.transaction(async (tx) => ...)`),
 * e.g. placing an order, confirming a purchase order, approving a return.
 *
 * It connects as the database owner, so RLS does NOT apply here: every
 * service function must check the caller's role itself (see lib/auth.ts).
 */
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> };

// `prepare: false` is required by Supabase's transaction pooler (port 6543).
const client = globalForDb.pg ?? postgres(connectionString, { prepare: false });
if (process.env.NODE_ENV !== "production") globalForDb.pg = client;

export const db = drizzle(client, { schema, casing: "snake_case" });
export type DB = typeof db;
export { schema };
