import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  blockedDateSchema,
  businessHoursItemSchema,
  getFirstZodError,
} from "@/lib/schemas";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { blockedDates, businessHours } from "@/server/db/schema";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = await getDb();
  const [hours, blocked] = await Promise.all([
    db.select().from(businessHours).orderBy(asc(businessHours.dayOfWeek)),
    db.select().from(blockedDates).orderBy(asc(blockedDates.blockedDate)),
  ]);

  return NextResponse.json({ businessHours: hours, blockedDates: blocked });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = z.array(businessHoursItemSchema).length(7).safeParse(body.hours);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    for (const item of parsed.data) {
      await db
        .update(businessHours)
        .set({
          startTime: item.startTime,
          endTime: item.endTime,
          isOpen: item.isOpen,
        })
        .where(eq(businessHours.dayOfWeek, item.dayOfWeek));
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[HOURS UPDATE ERROR]", err);
    return NextResponse.json({ error: "Failed to save hours." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = blockedDateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
  }

  const db = await getDb();
  const [created] = await db
    .insert(blockedDates)
    .values({
      blockedDate: parsed.data.blockedDate,
      reason: parsed.data.reason,
    })
    .returning();

  return NextResponse.json({ blockedDate: created }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  const db = await getDb();
  await db.delete(blockedDates).where(eq(blockedDates.id, id));
  return NextResponse.json({ ok: true });
}
