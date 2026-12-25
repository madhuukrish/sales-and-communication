import Link from "next/link";
import { ArrowRight, Calendar, CalendarPlus, CheckCircle2, Clock } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime, formatDuration } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";
import { listAppointmentsDetailed } from "@/server/services/appointments";

export const dynamic = "force-dynamic";

export default async function PortalDashboardPage() {
  const user = await requireUser();
  const appointments = await listAppointmentsDetailed({ customerId: user.id });

  const now = Date.now();
  const upcoming = appointments
    .filter(
      (a) =>
        (a.status === "pending" || a.status === "confirmed") &&
        a.scheduledStart.getTime() >= now
    )
    .sort((a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime());

  const completedCount = appointments.filter((a) => a.status === "completed").length;
  const nextAppt = upcoming[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#24393b] bg-[#0b1326] bg-tech-grid p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#4edea3]">
            Welcome back
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold sm:text-3xl">
            Hello, {user.fullName.split(" ")[0]}
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Schedule new consultations, review upcoming sessions, or update your contact details.
          </p>
        </div>
        <Link
          href="/portal/appointments/new"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#10b981] px-5 py-3 text-sm font-semibold text-[#003824] hover:bg-[#4edea3]"
        >
          <CalendarPlus className="h-4 w-4" />
          Book Appointment
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase tracking-wider">Upcoming</span>
            <Calendar className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {upcoming.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase tracking-wider">Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {completedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium uppercase tracking-wider">Total Bookings</span>
            <Clock className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-slate-900">
            {appointments.length}
          </p>
        </div>
      </div>

      {nextAppt ? (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Next Upcoming Appointment
            </p>
            <StatusBadge status={nextAppt.status} />
          </div>
          <h3 className="mt-2 font-heading text-xl font-bold text-slate-900">
            {nextAppt.serviceName}
          </h3>
          <p className="mt-1 text-sm text-slate-700">
            {formatDateTime(nextAppt.scheduledStart, "UTC")} UTC •{" "}
            {formatDuration(nextAppt.durationMinutes)}
          </p>
          {nextAppt.customerNotes && (
            <p className="mt-2 text-sm text-slate-600">Notes: {nextAppt.customerNotes}</p>
          )}
          <div className="mt-4">
            <Link
              href="/portal/appointments"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Manage appointment
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Calendar className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="mt-3 font-heading text-lg font-semibold text-slate-900">
            No upcoming appointments
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Pick an available date and time to schedule your next session.
          </p>
          <Link
            href="/portal/appointments/new"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Schedule Now
          </Link>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Recent Appointments
          </h3>
          <Link
            href="/portal/appointments"
            className="text-xs font-semibold text-blue-700 hover:underline"
          >
            View all
          </Link>
        </div>
        {appointments.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-slate-500">
            Your booking history will appear here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.slice(0, 5).map((appt) => (
              <div
                key={appt.id}
                className="flex flex-col justify-between gap-2 px-6 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium text-slate-900">{appt.serviceName}</p>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(appt.scheduledStart, "UTC")} UTC •{" "}
                    {formatDuration(appt.durationMinutes)}
                  </p>
                </div>
                <StatusBadge status={appt.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
