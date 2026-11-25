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
function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");
  // `prepare: false` is required by Supabase's transaction pooler (port 6543).
  return drizzle(postgres(url, { prepare: false }), { schema });
}

type Db = ReturnType<typeof connect>;
const globalForDb = globalThis as unknown as { db?: Db };

/**
 * Created on first use, so `next build` can import modules without a database.
 * Cached on globalThis so dev hot-reloads don't open new pools.
 */
export const db: Db = new Proxy({} as Db, {
  get(_target, prop, receiver) {
    globalForDb.db ??= connect();
    return Reflect.get(globalForDb.db, prop, receiver);
  },
});

export type DB = Db;
export { schema };
