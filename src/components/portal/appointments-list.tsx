"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarPlus, Clock, XCircle } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime, formatDuration } from "@/lib/utils";

interface AppointmentItem {
  id: string;
  serviceId: string;
  serviceName: string;
  durationMinutes: number;
  scheduledStart: string;
  status: string;
  customerNotes: string | null;
}

export function CustomerAppointmentsList({
  initialAppointments,
}: {
  initialAppointments: AppointmentItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialAppointments);
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filtered =
    filter === "all" ? items : items.filter((a) => a.status === filter);

  async function handleCancel(id: string) {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    setBusyId(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Unable to cancel appointment." });
        return;
      }
      setItems((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "cancelled" } : a))
      );
      setMessage({ type: "ok", text: "Appointment cancelled." });
      router.refresh();
    } catch {
      setMessage({ type: "err", text: "Network error." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "confirmed", "completed", "cancelled"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === s
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <Link
          href="/portal/appointments/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <CalendarPlus className="h-4 w-4" />
          New Booking
        </Link>
      </div>

      {message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No appointments found in this view.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((appt) => {
            const canCancel =
              appt.status === "pending" || appt.status === "confirmed";
            return (
              <div
                key={appt.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-heading text-base font-bold text-slate-900">
                      {appt.serviceName}
                    </h3>
                    <StatusBadge status={appt.status} />
                  </div>
                  <p className="flex items-center gap-1.5 text-sm text-slate-600">
                    <Clock className="h-4 w-4 text-slate-400" />
                    {formatDateTime(appt.scheduledStart, "UTC")} UTC •{" "}
                    {formatDuration(appt.durationMinutes)}
                  </p>
                  {appt.customerNotes && (
                    <p className="text-xs text-slate-500">Note: {appt.customerNotes}</p>
                  )}
                </div>

                {canCancel && (
                  <button
                    type="button"
                    disabled={busyId === appt.id}
                    onClick={() => handleCancel(appt.id)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    {busyId === appt.id ? "Cancelling..." : "Cancel"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
