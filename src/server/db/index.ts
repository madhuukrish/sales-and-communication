import path from "node:path";
import fs from "node:fs";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";
import { ensureSchemaAndSeed } from "./bootstrap";

export type AppDatabase = NodePgDatabase<typeof schema>;

type DbGlobal = {
  dbPromise?: Promise<AppDatabase>;
  pgliteClient?: PGlite;
  pgPool?: Pool;
  dbMode?: "postgres" | "pglite";
};

const globalForDb = globalThis as typeof globalThis & { __scDbGlobal?: DbGlobal };
const dbState: DbGlobal = globalForDb.__scDbGlobal ?? {};
globalForDb.__scDbGlobal = dbState;

async function initDatabase(): Promise<AppDatabase> {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (databaseUrl) {
    const isRemote =
      !/localhost|127\.0\.0\.1/i.test(databaseUrl) ||
      /sslmode=require/i.test(databaseUrl);
    // Strip sslmode query param so pg uses our explicit ssl config cleanly
    const cleanUrl = databaseUrl
      .replace(/([?&])sslmode=[^&]*&?/i, "$1")
      .replace(/[?&]$/, "");

    const pool = new Pool({
      connectionString: cleanUrl,
      max: 3,
      ...(isRemote ? { ssl: { rejectUnauthorized: false } } : {}),
    });
    dbState.pgPool = pool;
    dbState.dbMode = "postgres";
    const db = drizzlePg(pool, { schema });
    await ensureSchemaAndSeed({
      execSql: async (sqlText: string) => {
        await pool.query(sqlText);
      },
      db,
    });
    return db;
  }

  const folderName = process.env.PGLITE_DATA_DIR?.trim() || "postgres";
  const dataDir = path.isAbsolute(folderName)
    ? folderName
    : path.join(/*turbopackIgnore: true*/ process.cwd(), "data", path.basename(folderName));
  fs.mkdirSync(dataDir, { recursive: true });

  const client = new PGlite(dataDir);
  await client.waitReady;
  dbState.pgliteClient = client;
  dbState.dbMode = "pglite";
  const db = drizzlePglite(client, { schema }) as unknown as AppDatabase;
  await ensureSchemaAndSeed({
    execSql: async (sqlText: string) => {
      await client.exec(sqlText);
    },
    db,
  });
  return db;
}

export async function getDb(): Promise<AppDatabase> {
  if (!dbState.dbPromise) {
    dbState.dbPromise = initDatabase().catch((err) => {
      console.error("[DB INIT ERROR]", err);
      dbState.dbPromise = undefined;
      throw err;
    });
  }
  return dbState.dbPromise;
}

export function getDbMode(): "postgres" | "pglite" {
  if (process.env.DATABASE_URL?.trim()) return "postgres";
  return dbState.dbMode ?? "pglite";
}
