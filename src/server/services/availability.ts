import { and, eq, gte, inArray, lte } from "drizzle-orm";
import { getDb } from "@/server/db";
import { appointments, blockedDates, businessHours, services } from "@/server/db/schema";
import { getAppSettings } from "./settings";

export interface TimeSlot {
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  startIso: string;
  endIso: string;
  available: boolean;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function buildUtcDate(dateStr: string, hhmm: string): Date {
  return new Date(`${dateStr}T${hhmm}:00.000Z`);
}

export function computeAvailableSlots(params: {
  dateStr: string;
  dayStartTime: string;
  dayEndTime: string;
  isOpen: boolean;
  isBlocked: boolean;
  durationMinutes: number;
  slotIntervalMinutes: number;
  bufferMinutes: number;
  minLeadHours: number;
  existingRanges: Array<{ start: Date; end: Date }>;
  now?: Date;
}): TimeSlot[] {
  if (!params.isOpen || params.isBlocked) return [];

  const startMin = timeToMinutes(params.dayStartTime);
  const endMin = timeToMinutes(params.dayEndTime);
  if (endMin - startMin < params.durationMinutes) return [];

  const nowMs = (params.now ?? new Date()).getTime();
  const leadMs = params.minLeadHours * 60 * 60 * 1000;
  const bufferMs = params.bufferMinutes * 60 * 1000;

  const slots: TimeSlot[] = [];

  for (
    let cursor = startMin;
    cursor + params.durationMinutes <= endMin;
    cursor += params.slotIntervalMinutes
  ) {
    const startTime = minutesToTime(cursor);
    const endTime = minutesToTime(cursor + params.durationMinutes);
    const startDate = buildUtcDate(params.dateStr, startTime);
    const endDate = buildUtcDate(params.dateStr, endTime);

    const isAfterLead = startDate.getTime() >= nowMs + leadMs;
    const hasConflict = params.existingRanges.some((busy) => {
      const busyStart = busy.start.getTime() - bufferMs;
      const busyEnd = busy.end.getTime() + bufferMs;
      return startDate.getTime() < busyEnd && endDate.getTime() > busyStart;
    });

    slots.push({
      startTime,
      endTime,
      startIso: startDate.toISOString(),
      endIso: endDate.toISOString(),
      available: isAfterLead && !hasConflict,
    });
  }

  return slots;
}

export async function getAvailableSlotsForServiceDate(params: {
  serviceId: string;
  dateStr: string;
}): Promise<{ serviceName: string; durationMinutes: number; slots: TimeSlot[]; blockedReason?: string }> {
  const db = await getDb();
  const [service] = await db
    .select()
    .from(services)
    .where(and(eq(services.id, params.serviceId), eq(services.isActive, true)))
    .limit(1);

  if (!service) {
    throw new Error("Service not found or inactive.");
  }

  const parsedDate = new Date(`${params.dateStr}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("Invalid date.");
  }

  const dayOfWeek = parsedDate.getUTCDay();
  const [hours] = await db
    .select()
    .from(businessHours)
    .where(eq(businessHours.dayOfWeek, dayOfWeek))
    .limit(1);

  const [blocked] = await db
    .select()
    .from(blockedDates)
    .where(eq(blockedDates.blockedDate, params.dateStr))
    .limit(1);

  if (blocked) {
    return {
      serviceName: service.name,
      durationMinutes: service.durationMinutes,
      slots: [],
      blockedReason: blocked.reason,
    };
  }

  const dayStart = new Date(`${params.dateStr}T00:00:00.000Z`);
  const dayEnd = new Date(`${params.dateStr}T23:59:59.999Z`);

  const existing = await db
    .select({
      start: appointments.scheduledStart,
      end: appointments.scheduledEnd,
    })
    .from(appointments)
    .where(
      and(
        inArray(appointments.status, ["pending", "confirmed"]),
        gte(appointments.scheduledEnd, dayStart),
        lte(appointments.scheduledStart, dayEnd)
      )
    );

  const settings = await getAppSettings();

  const slots = computeAvailableSlots({
    dateStr: params.dateStr,
    dayStartTime: hours?.startTime ?? "09:00",
    dayEndTime: hours?.endTime ?? "17:00",
    isOpen: hours?.isOpen ?? false,
    isBlocked: false,
    durationMinutes: service.durationMinutes,
    slotIntervalMinutes: settings.slotIntervalMinutes,
    bufferMinutes: settings.bufferMinutes,
    minLeadHours: settings.minLeadHours,
    existingRanges: existing,
  });

  return {
    serviceName: service.name,
    durationMinutes: service.durationMinutes,
    slots,
  };
}
