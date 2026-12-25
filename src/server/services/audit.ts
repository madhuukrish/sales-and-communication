import { getDb } from "@/server/db";
import { auditLogs } from "@/server/db/schema";

export async function recordAuditLog(params: {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    const db = await getDb();
    await db.insert(auditLogs).values({
      actorId: params.actorId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? null,
      metadata: JSON.stringify(params.metadata ?? {}),
    });
  } catch (err) {
    console.error("[AUDIT LOG ERROR]", err);
  }
}
