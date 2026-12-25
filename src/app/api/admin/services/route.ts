import { NextResponse } from "next/server";
import { getFirstZodError, serviceUpsertSchema } from "@/lib/schemas";
import { slugify } from "@/lib/utils";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { services } from "@/server/db/schema";
import { recordAuditLog } from "@/server/services/audit";
import { listAllServices } from "@/server/services/services";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await listAllServices();
  return NextResponse.json({ services: rows });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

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

    const [created] = await db
      .insert(services)
      .values({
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
      })
      .returning();

    await recordAuditLog({
      actorId: user.id,
      action: "service.created",
      entityType: "service",
      entityId: created.id,
    });

    return NextResponse.json({ service: created }, { status: 201 });
  } catch (err) {
    console.error("[CREATE SERVICE ERROR]", err);
    return NextResponse.json(
      { error: "Unable to create service (slug may already exist)." },
      { status: 400 }
    );
  }
}
