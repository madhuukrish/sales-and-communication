import { and, desc, eq, gt, inArray, lt, ne } from "drizzle-orm";
import { getDb } from "@/server/db";
import { appointments, services, users } from "@/server/db/schema";
import { buildUtcDate } from "./availability";
import { getAppSettings } from "./settings";
import { sendEmail } from "./email";
import { recordAuditLog } from "./audit";

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

export async function createAppointmentRecord(params: {
  customerId: string;
  serviceId: string;
  date: string;
  startTime: string;
  timezone?: string;
  customerNotes?: string;
  adminNotes?: string;
  status?: "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
  actorId: string;
  bypassLeadTime?: boolean;
}) {
  const db = await getDb();
  const settings = await getAppSettings();

  const [service] = await db
    .select()
    .from(services)
    .where(eq(services.id, params.serviceId))
    .limit(1);

  if (!service || (!service.isActive && !params.bypassLeadTime)) {
    throw new Error("Selected service is not available.");
  }

  const [customer] = await db
    .select({ id: users.id, fullName: users.fullName, email: users.email })
    .from(users)
    .where(eq(users.id, params.customerId))
    .limit(1);

  if (!customer) {
    throw new Error("Customer not found.");
  }

  const scheduledStart = buildUtcDate(params.date, params.startTime);
  if (Number.isNaN(scheduledStart.getTime())) {
    throw new Error("Invalid appointment date or time.");
  }
  const scheduledEnd = new Date(
    scheduledStart.getTime() + service.durationMinutes * 60_000
  );

  if (!params.bypassLeadTime) {
    const minTime = Date.now() + settings.minLeadHours * 60 * 60 * 1000;
    if (scheduledStart.getTime() < minTime) {
      throw new Error(
        `Appointments must be booked at least ${settings.minLeadHours} hour(s) in advance.`
      );
    }
  }

  const statusToUse = params.status ?? settings.defaultBookingStatus;
  const bufferMs = settings.bufferMinutes * 60_000;
  const checkStart = new Date(scheduledStart.getTime() - bufferMs);
  const checkEnd = new Date(scheduledEnd.getTime() + bufferMs);

  const created = await db.transaction(async (tx) => {
    const conflicts = await tx
      .select({ id: appointments.id })
      .from(appointments)
      .where(
        and(
          inArray(appointments.status, ["pending", "confirmed"]),
          lt(appointments.scheduledStart, checkEnd),
          gt(appointments.scheduledEnd, checkStart)
        )
      )
      .limit(1);

    if (conflicts.length > 0) {
      throw new ConflictError(
        "That time slot was just booked or overlaps with an existing appointment. Please choose another slot."
      );
    }

    const [row] = await tx
      .insert(appointments)
      .values({
        customerId: customer.id,
        serviceId: service.id,
        scheduledStart,
        scheduledEnd,
        timezone: params.timezone || settings.timezone,
        status: statusToUse,
        customerNotes: params.customerNotes || null,
        adminNotes: params.adminNotes || null,
        createdBy: params.actorId,
      })
      .returning();

    return row;
  });

  await recordAuditLog({
    actorId: params.actorId,
    action: "appointment.created",
    entityType: "appointment",
    entityId: created.id,
    metadata: {
      serviceId: service.id,
      customerId: customer.id,
      status: statusToUse,
      scheduledStart: scheduledStart.toISOString(),
    },
  });

  await sendEmail({
    to: customer.email,
    subject: `Appointment ${statusToUse === "confirmed" ? "Confirmed" : "Received"}: ${service.name}`,
    text: `Hello ${customer.fullName},\n\nYour appointment for ${service.name} on ${scheduledStart.toUTCString()} has been recorded with status: ${statusToUse}.\n\nThank you,\n${settings.businessName}`,
  });

  return created;
}

export async function rescheduleAppointmentRecord(params: {
  appointmentId: string;
  date: string;
  startTime: string;
  actorId: string;
  isAdmin: boolean;
}) {
  const db = await getDb();
  const settings = await getAppSettings();

  const [existing] = await db
    .select()
    .from(appointments)
    .where(eq(appointments.id, params.appointmentId))
    .limit(1);

  if (!existing) throw new Error("Appointment not found.");
  if (!params.isAdmin && existing.customerId !== params.actorId) {
    throw new Error("You do not have permission to modify this appointment.");
  }

  const [service] = await db
    .select()
    .from(services)
    .where(eq(services.id, existing.serviceId))
    .limit(1);
  if (!service) throw new Error("Service not found.");

  const scheduledStart = buildUtcDate(params.date, params.startTime);
  const scheduledEnd = new Date(
    scheduledStart.getTime() + service.durationMinutes * 60_000
  );
  const bufferMs = settings.bufferMinutes * 60_000;

  const updated = await db.transaction(async (tx) => {
    const conflicts = await tx
      .select({ id: appointments.id })
      .from(appointments)
      .where(
        and(
          ne(appointments.id, existing.id),
          inArray(appointments.status, ["pending", "confirmed"]),
          lt(appointments.scheduledStart, new Date(scheduledEnd.getTime() + bufferMs)),
          gt(appointments.scheduledEnd, new Date(scheduledStart.getTime() - bufferMs))
        )
      )
      .limit(1);

    if (conflicts.length > 0) {
      throw new ConflictError("That time slot is no longer available.");
    }

    const [row] = await tx
      .update(appointments)
      .set({
        scheduledStart,
        scheduledEnd,
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, existing.id))
      .returning();

    return row;
  });

  await recordAuditLog({
    actorId: params.actorId,
    action: "appointment.rescheduled",
    entityType: "appointment",
    entityId: updated.id,
    metadata: { scheduledStart: scheduledStart.toISOString() },
  });

  return updated;
}

export async function listAppointmentsDetailed(filter?: {
  customerId?: string;
  status?: string;
}) {
  const db = await getDb();
  const conditions = [];
  if (filter?.customerId) {
    conditions.push(eq(appointments.customerId, filter.customerId));
  }
  if (filter?.status && filter.status !== "all") {
    conditions.push(eq(appointments.status, filter.status));
  }

  const base = db
    .select({
      id: appointments.id,
      customerId: appointments.customerId,
      customerName: users.fullName,
      customerEmail: users.email,
      customerCompany: users.companyName,
      serviceId: appointments.serviceId,
      serviceName: services.name,
      durationMinutes: services.durationMinutes,
      priceCents: services.priceCents,
      currency: services.currency,
      scheduledStart: appointments.scheduledStart,
      scheduledEnd: appointments.scheduledEnd,
      timezone: appointments.timezone,
      status: appointments.status,
      customerNotes: appointments.customerNotes,
      adminNotes: appointments.adminNotes,
      createdAt: appointments.createdAt,
    })
    .from(appointments)
    .innerJoin(users, eq(appointments.customerId, users.id))
    .innerJoin(services, eq(appointments.serviceId, services.id));

  const query =
    conditions.length > 0 ? base.where(and(...conditions)) : base;

  return query.orderBy(desc(appointments.scheduledStart));
}
