import { CustomerAppointmentsList } from "@/components/portal/appointments-list";
import { requireUser } from "@/server/auth/session";
import { listAppointmentsDetailed } from "@/server/services/appointments";

export const dynamic = "force-dynamic";

export default async function PortalAppointmentsPage() {
  const user = await requireUser();
  const rows = await listAppointmentsDetailed({ customerId: user.id });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          My Appointments
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Review upcoming and past consultations or cancel within the notice window.
        </p>
      </div>
      <CustomerAppointmentsList
        initialAppointments={rows.map((r) => ({
          id: r.id,
          serviceId: r.serviceId,
          serviceName: r.serviceName,
          durationMinutes: r.durationMinutes,
          scheduledStart: r.scheduledStart.toISOString(),
          status: r.status,
          customerNotes: r.customerNotes,
        }))}
      />
    </div>
  );
}
