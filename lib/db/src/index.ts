import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

export const isMockDb = process.env.MOCK_DB === "true";

if (!isMockDb && !process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database? (Set MOCK_DB=true to run without one.)",
  );
}

function makeStub<T>(name: string): T {
  return new Proxy(
    {},
    {
      get() {
        throw new Error(
          `${name} accessed while MOCK_DB=true; route should branch on isMockDb`,
        );
      },
    },
  ) as T;
}

export const pool: pg.Pool = isMockDb
  ? makeStub<pg.Pool>("db pool")
  : new Pool({ connectionString: process.env.DATABASE_URL });

export const db: NodePgDatabase<typeof schema> = isMockDb
  ? makeStub<NodePgDatabase<typeof schema>>("db")
  : drizzle(pool, { schema });

export * from "./schema";
