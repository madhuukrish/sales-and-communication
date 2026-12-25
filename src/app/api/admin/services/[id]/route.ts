import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getFirstZodError, serviceUpsertSchema } from "@/lib/schemas";
import { slugify } from "@/lib/utils";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { services } from "@/server/db/schema";
import { recordAuditLog } from "@/server/services/audit";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = serviceUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    const slug = slugify(parsed.data.slug || parsed.data.name);
    const priceCents =
      parsed.data.priceDollars === "" ||
      parsed.data.priceDollars === null ||
      parsed.data.priceDollars === undefined
        ? null
        : Math.round(Number(parsed.data.priceDollars) * 100);

    const [updated] = await db
      .update(services)
      .set({
        name: parsed.data.name,
        slug,
        category: parsed.data.category,
        shortDescription: parsed.data.shortDescription,
        description: parsed.data.description,
        deliverables: JSON.stringify(parsed.data.deliverables),
        durationMinutes: parsed.data.durationMinutes,
        priceCents,
        currency: parsed.data.currency.toUpperCase(),
        isActive: parsed.data.isActive,
        sortOrder: parsed.data.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: user.id,
      action: "service.updated",
      entityType: "service",
      entityId: id,
    });

    return NextResponse.json({ service: updated });
  } catch (err) {
    console.error("[UPDATE SERVICE ERROR]", err);
    return NextResponse.json({ error: "Unable to update service." }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const db = await getDb();
  try {
    await db.delete(services).where(eq(services.id, id));
    await recordAuditLog({
      actorId: user.id,
      action: "service.deleted",
      entityType: "service",
      entityId: id,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error:
          "Cannot delete a service with existing appointments. Mark it inactive instead.",
      },
      { status: 400 }
    );
  }
}
