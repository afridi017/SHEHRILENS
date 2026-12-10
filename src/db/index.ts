import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl =
  process.env.DATABASE_URL || "postgresql://demo:demo@localhost:5432/demo";

// DEMO CHECK: agar real DATABASE_URL nahi hai to DB try hi nahi karenge
export const isDemoDb =
  !process.env.DATABASE_URL ||
  process.env.DATABASE_URL.includes("demo") ||
  process.env.DATABASE_URL.includes("localhost");

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 2000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool, { schema });
