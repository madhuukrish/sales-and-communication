import { asc } from "drizzle-orm";
import { AvailabilityManager } from "@/components/admin/availability-manager";
import { getDb } from "@/server/db";
import { blockedDates, businessHours } from "@/server/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminAvailabilityPage() {
  const db = await getDb();
  const [hours, blocked] = await Promise.all([
    db.select().from(businessHours).orderBy(asc(businessHours.dayOfWeek)),
    db.select().from(blockedDates).orderBy(asc(blockedDates.blockedDate)),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Availability &amp; Hours
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Configure weekly open hours and block holidays or unavailable dates.
        </p>
      </div>
      <AvailabilityManager
        initialHours={hours.map((h) => ({
          dayOfWeek: h.dayOfWeek,
          startTime: h.startTime,
          endTime: h.endTime,
          isOpen: h.isOpen,
        }))}
        initialBlocked={blocked.map((b) => ({
          id: b.id,
          blockedDate: b.blockedDate,
          reason: b.reason,
        }))}
      />
    </div>
  );
}
