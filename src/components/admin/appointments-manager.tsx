"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime, formatDuration } from "@/lib/utils";

interface AppointmentRow {
  id: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  durationMinutes: number;
  scheduledStart: string;
  status: string;
  customerNotes: string | null;
}

interface Option {
  id: string;
  label: string;
}

export function AdminAppointmentsManager({
  initialAppointments,
  customerOptions,
  serviceOptions,
}: {
  initialAppointments: AppointmentRow[];
  customerOptions: Option[];
  serviceOptions: Option[];
}) {
  const [items, setItems] = useState(initialAppointments);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [form, setForm] = useState({
    customerId: customerOptions[0]?.id ?? "",
    serviceId: serviceOptions[0]?.id ?? "",
    date: tomorrow,
    startTime: "10:00",
    status: "confirmed",
    adminNotes: "",
  });

  const filtered =
    statusFilter === "all" ? items : items.filter((a) => a.status === statusFilter);

  async function updateStatus(id: string, status: string) {
    setMsg(null);
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      setMsg(`Appointment updated to ${status}.`);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this appointment permanently?")) return;
    const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((a) => a.id !== id));
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, timezone: "UTC" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not create booking.");
      setSaving(false);
      return;
    }

    const listRes = await fetch("/api/appointments");
    const listData = await listRes.json();
    if (listRes.ok && listData.appointments) {
      setItems(listData.appointments);
    }
    setShowAdd(false);
    setMsg("Appointment created.");
    setSaving(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "confirmed", "completed", "cancelled", "no_show"].map(
            (s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                  statusFilter === s
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                }`}
              >
                {s.replace("_", " ")}
              </button>
            )
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAdd ? "Close" : "New Appointment"}
        </button>
      </div>

      {msg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {msg}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
        >
          <h3 className="font-heading text-base font-bold text-slate-900">
            Schedule Appointment for Customer
          </h3>
          {error && (
            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <select
              required
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {customerOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <select
              required
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {serviceOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="time"
              required
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
            </select>
            <input
              placeholder="Admin notes (optional)"
              value={form.adminNotes}
              onChange={(e) => setForm({ ...form, adminNotes: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {saving ? "Booking..." : "Create Booking"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Scheduled (UTC)</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    No appointments found.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{a.customerName}</p>
                      <p className="text-xs text-slate-500">{a.customerEmail}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-800">{a.serviceName}</p>
                      <p className="text-xs text-slate-500">
                        {formatDuration(a.durationMinutes)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {formatDateTime(a.scheduledStart, "UTC")}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <select
                          value={a.status}
                          onChange={(e) => updateStatus(a.id, e.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="no_show">No show</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDelete(a.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete appointment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
