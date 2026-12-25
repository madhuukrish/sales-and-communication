import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getFirstZodError, updateAppointmentSchema } from "@/lib/schemas";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { appointments } from "@/server/db/schema";
import {
  ConflictError,
  rescheduleAppointmentRecord,
} from "@/server/services/appointments";
import { recordAuditLog } from "@/server/services/audit";
import { getAppSettings } from "@/server/services/settings";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = await getDb();

  const [existing] = await db
    .select()
    .from(appointments)
    .where(eq(appointments.id, id))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  }

  const isAdmin = user.role === "admin";
  if (!isAdmin && existing.customerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = updateAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    if (parsed.data.date && parsed.data.startTime) {
      await rescheduleAppointmentRecord({
        appointmentId: id,
        date: parsed.data.date,
        startTime: parsed.data.startTime,
        actorId: user.id,
        isAdmin,
      });
    }

    const updatePayload: Record<string, unknown> = { updatedAt: new Date() };

    if (parsed.data.status) {
      if (!isAdmin) {
        if (parsed.data.status !== "cancelled") {
          return NextResponse.json(
            { error: "Customers can only cancel their appointments." },
            { status: 403 }
          );
        }
        const settings = await getAppSettings();
        const hoursUntil =
          (existing.scheduledStart.getTime() - Date.now()) / (1000 * 60 * 60);
        if (hoursUntil < settings.cancellationWindowHours) {
          return NextResponse.json(
            {
              error: `Appointments must be cancelled at least ${settings.cancellationWindowHours} hours in advance. Please contact our team.`,
            },
            { status: 400 }
          );
        }
      }
      updatePayload.status = parsed.data.status;
    }

    if (parsed.data.customerNotes !== undefined) {
      updatePayload.customerNotes = parsed.data.customerNotes || null;
    }
    if (isAdmin && parsed.data.adminNotes !== undefined) {
      updatePayload.adminNotes = parsed.data.adminNotes || null;
    }

    const [updated] = await db
      .update(appointments)
      .set(updatePayload)
      .where(eq(appointments.id, id))
      .returning();

    await recordAuditLog({
      actorId: user.id,
      action: "appointment.updated",
      entityType: "appointment",
      entityId: id,
      metadata: { status: parsed.data.status ?? existing.status },
    });

    return NextResponse.json({ appointment: updated });
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    const msg = err instanceof Error ? err.message : "Update failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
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
  await db.delete(appointments).where(eq(appointments.id, id));
  await recordAuditLog({
    actorId: user.id,
    action: "appointment.deleted",
    entityType: "appointment",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
