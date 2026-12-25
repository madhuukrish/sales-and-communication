import { BookingWizard } from "@/components/booking/booking-wizard";
import { listActiveServices } from "@/server/services/services";

export const dynamic = "force-dynamic";

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ serviceId?: string }>;
}) {
  const { serviceId } = await searchParams;
  const services = await listActiveServices();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Book an Appointment
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Choose a service and reserve an available time slot. Double-bookings are automatically prevented.
        </p>
      </div>
      <BookingWizard services={services} initialServiceId={serviceId} />
    </div>
  );
}
