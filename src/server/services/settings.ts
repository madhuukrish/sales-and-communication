import { getDb } from "@/server/db";
import { appSettings } from "@/server/db/schema";
import { DEFAULT_SETTINGS } from "@/server/db/seed-data";

export interface AppSettingsMap {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  slotIntervalMinutes: number;
  bufferMinutes: number;
  minLeadHours: number;
  cancellationWindowHours: number;
  defaultBookingStatus: "pending" | "confirmed";
  timezone: string;
}

export async function getAppSettings(): Promise<AppSettingsMap> {
  const db = await getDb();
  const rows = await db.select().from(appSettings);
  const raw: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    raw[row.key] = row.value;
  }

  return {
    businessName: raw.businessName || DEFAULT_SETTINGS.businessName,
    businessEmail: raw.businessEmail || DEFAULT_SETTINGS.businessEmail,
    businessPhone: raw.businessPhone || DEFAULT_SETTINGS.businessPhone,
    businessAddress: raw.businessAddress || DEFAULT_SETTINGS.businessAddress,
    slotIntervalMinutes: Math.max(15, Number(raw.slotIntervalMinutes) || 30),
    bufferMinutes: Math.max(0, Number(raw.bufferMinutes) || 0),
    minLeadHours: Math.max(0, Number(raw.minLeadHours) || 2),
    cancellationWindowHours: Math.max(0, Number(raw.cancellationWindowHours) || 12),
    defaultBookingStatus:
      raw.defaultBookingStatus === "confirmed" ? "confirmed" : "pending",
    timezone: raw.timezone || "UTC",
  };
}

export async function updateAppSettings(settings: AppSettingsMap) {
  const db = await getDb();
  const entries: Array<[string, string]> = [
    ["businessName", settings.businessName],
    ["businessEmail", settings.businessEmail],
    ["businessPhone", settings.businessPhone],
    ["businessAddress", settings.businessAddress],
    ["slotIntervalMinutes", String(settings.slotIntervalMinutes)],
    ["bufferMinutes", String(settings.bufferMinutes)],
    ["minLeadHours", String(settings.minLeadHours)],
    ["cancellationWindowHours", String(settings.cancellationWindowHours)],
    ["defaultBookingStatus", settings.defaultBookingStatus],
    ["timezone", settings.timezone],
  ];

  const now = new Date();
  for (const [key, value] of entries) {
    await db
      .insert(appSettings)
      .values({ key, value, updatedAt: now })
      .onConflictDoUpdate({
        target: appSettings.key,
        set: { value, updatedAt: now },
      });
  }
}
