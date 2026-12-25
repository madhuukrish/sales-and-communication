import { asc, eq } from "drizzle-orm";
import { AdminAppointmentsManager } from "@/components/admin/appointments-manager";
import { getDb } from "@/server/db";
import { users } from "@/server/db/schema";
import { listAppointmentsDetailed } from "@/server/services/appointments";
import { listAllServices } from "@/server/services/services";

export const dynamic = "force-dynamic";

export default async function AdminAppointmentsPage() {
  const db = await getDb();
  const [appointments, customers, services] = await Promise.all([
    listAppointmentsDetailed(),
    db
      .select({ id: users.id, fullName: users.fullName, email: users.email })
      .from(users)
      .where(eq(users.role, "customer"))
      .orderBy(asc(users.fullName)),
    listAllServices(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Appointment Management
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Approve, complete, cancel, or create bookings on behalf of customers.
        </p>
      </div>
      <AdminAppointmentsManager
        initialAppointments={appointments.map((a) => ({
          id: a.id,
          customerName: a.customerName,
          customerEmail: a.customerEmail,
          serviceName: a.serviceName,
          durationMinutes: a.durationMinutes,
          scheduledStart: a.scheduledStart.toISOString(),
          status: a.status,
          customerNotes: a.customerNotes,
        }))}
        customerOptions={customers.map((c) => ({
          id: c.id,
          label: `${c.fullName} (${c.email})`,
        }))}
        serviceOptions={services
          .filter((s) => s.isActive)
          .map((s) => ({
            id: s.id,
            label: `${s.name} (${s.durationMinutes} min)`,
          }))}
      />
    </div>
  );
}
