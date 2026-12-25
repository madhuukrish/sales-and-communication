import { asc, eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { services } from "@/server/db/schema";

export async function listActiveServices() {
  const db = await getDb();
  return db
    .select()
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(asc(services.sortOrder), asc(services.name));
}

export async function listAllServices() {
  const db = await getDb();
  return db
    .select()
    .from(services)
    .orderBy(asc(services.sortOrder), asc(services.name));
}

export async function getServiceBySlug(slug: string) {
  const db = await getDb();
  const [svc] = await db
    .select()
    .from(services)
    .where(eq(services.slug, slug))
    .limit(1);
  return svc ?? null;
}
