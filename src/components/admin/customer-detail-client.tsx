"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquarePlus } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface Props {
  customer: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    companyName: string | null;
    status: string;
  };
  appointments: Array<{
    id: string;
    serviceName: string;
    scheduledStart: string;
    status: string;
  }>;
  notes: Array<{ id: string; note: string; createdAt: string }>;
}

export function CustomerDetailClient({ customer, appointments, notes: initialNotes }: Props) {
  const [form, setForm] = useState({
    fullName: customer.fullName,
    email: customer.email,
    phone: customer.phone ?? "",
    companyName: customer.companyName ?? "",
    status: customer.status,
  });
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [notes, setNotes] = useState(initialNotes);
  const [noteText, setNoteText] = useState("");
  const [addingNote, setAddingNote] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    const res = await fetch(`/api/admin/customers/${customer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSaveMsg(res.ok ? "Customer saved." : data.error || "Save failed.");
    setSaving(false);
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    const res = await fetch(`/api/admin/customers/${customer.id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: noteText }),
    });
    const data = await res.json();
    if (res.ok && data.note) {
      setNotes((prev) => [
        { ...data.note, createdAt: data.note.createdAt || new Date().toISOString() },
        ...prev,
      ]);
      setNoteText("");
    }
    setAddingNote(false);
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Customers
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-slate-900">
              Customer Profile
            </h2>
            <StatusBadge status={form.status} />
          </div>
          {saveMsg && (
            <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800">
              {saveMsg}
            </p>
          )}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Full Name</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Company</label>
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="active">Active</option>
              <option value="lead">Lead</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Internal Admin Notes
            </h3>
            <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
              <input
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a follow-up note or account update..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={addingNote}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <MessageSquarePlus className="h-4 w-4" />
                Add
              </button>
            </form>
            <div className="mt-4 space-y-2.5">
              {notes.length === 0 ? (
                <p className="text-sm text-slate-500">No notes yet.</p>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm text-slate-700"
                  >
                    <p>{n.note}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDateTime(n.createdAt, "UTC")} UTC
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Appointment History
            </h3>
            <div className="mt-4 divide-y divide-slate-100">
              {appointments.length === 0 ? (
                <p className="text-sm text-slate-500">No appointments recorded.</p>
              ) : (
                appointments.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{a.serviceName}</p>
                      <p className="text-xs text-slate-500">
                        {formatDateTime(a.scheduledStart, "UTC")} UTC
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
