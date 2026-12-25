import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import {
  ArrowRight,
  Calendar,
  Database,
  Inbox,
  Users,
  Clock,
} from "lucide-react";
import { OverviewChart } from "@/components/admin/overview-chart";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { getDb, getDbMode } from "@/server/db";
import { contactInquiries, users } from "@/server/db/schema";
import { listAppointmentsDetailed } from "@/server/services/appointments";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const db = await getDb();
  const dbMode = getDbMode();

  const [[customerCountRow], [openInquiriesRow], allAppointments, recentInquiries] =
    await Promise.all([
      db
        .select({ value: count() })
        .from(users)
        .where(eq(users.role, "customer")),
      db
        .select({ value: count() })
        .from(contactInquiries)
        .where(eq(contactInquiries.status, "new")),
      listAppointmentsDetailed(),
      db
        .select()
        .from(contactInquiries)
        .orderBy(desc(contactInquiries.createdAt))
        .limit(4),
    ]);

  const now = Date.now();
  const pendingCount = allAppointments.filter((a) => a.status === "pending").length;
  const upcoming = allAppointments
    .filter(
      (a) =>
        (a.status === "pending" || a.status === "confirmed") &&
        a.scheduledStart.getTime() >= now
    )
    .sort((a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime());

  const chartData = [
    { name: "Pending", count: allAppointments.filter((a) => a.status === "pending").length },
    { name: "Confirmed", count: allAppointments.filter((a) => a.status === "confirmed").length },
    { name: "Completed", count: allAppointments.filter((a) => a.status === "completed").length },
    { name: "Cancelled", count: allAppointments.filter((a) => a.status === "cancelled").length },
  ];

  const kpis = [
    {
      label: "Total Customers",
      value: customerCountRow?.value ?? 0,
      icon: Users,
      href: "/admin/customers",
      accent: "text-blue-700 bg-blue-50",
    },
    {
      label: "Upcoming Bookings",
      value: upcoming.length,
      icon: Calendar,
      href: "/admin/appointments",
      accent: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Pending Approval",
      value: pendingCount,
      icon: Clock,
      href: "/admin/appointments",
      accent: "text-amber-700 bg-amber-50",
    },
    {
      label: "New Inquiries",
      value: openInquiriesRow?.value ?? 0,
      icon: Inbox,
      href: "/admin/inquiries",
      accent: "text-indigo-700 bg-indigo-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Business Overview
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Monitor customers, appointments, and incoming inquiries at a glance.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs">
          <Database className="h-3.5 w-3.5 text-emerald-600" />
          {dbMode === "pglite"
            ? "Local PostgreSQL (./data/postgres)"
            : "Connected PostgreSQL Server"}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${kpi.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-heading text-3xl font-bold text-slate-900">
                {kpi.value}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Appointments by Status
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Live breakdown across all recorded bookings
          </p>
          <div className="mt-4">
            <OverviewChart data={chartData} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Recent Inquiries
            </h3>
            <Link
              href="/admin/inquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              Inbox <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {recentInquiries.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-slate-500">
              No inquiries received yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentInquiries.map((inq) => (
                <div key={inq.id} className="px-6 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{inq.name}</p>
                    <StatusBadge status={inq.status} />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-600">{inq.subject}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Upcoming Schedule
          </h3>
          <Link
            href="/admin/appointments"
            className="text-xs font-semibold text-blue-700 hover:underline"
          >
            Manage all
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-slate-500">
            No upcoming appointments scheduled.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Service</th>
                  <th className="px-6 py-3">Date &amp; Time (UTC)</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {upcoming.slice(0, 6).map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{appt.customerName}</p>
                      <p className="text-xs text-slate-500">{appt.customerEmail}</p>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{appt.serviceName}</td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {formatDateTime(appt.scheduledStart, "UTC")}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
