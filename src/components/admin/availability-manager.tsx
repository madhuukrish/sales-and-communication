"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { DAY_NAMES } from "@/lib/utils";

interface HourRow {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isOpen: boolean;
}

interface BlockedRow {
  id: string;
  blockedDate: string;
  reason: string;
}

export function AvailabilityManager({
  initialHours,
  initialBlocked,
}: {
  initialHours: HourRow[];
  initialBlocked: BlockedRow[];
}) {
  const [hours, setHours] = useState(initialHours);
  const [blocked, setBlocked] = useState(initialBlocked);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [newBlock, setNewBlock] = useState({ blockedDate: "", reason: "" });

  async function saveHours() {
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/availability", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hours }),
    });
    setMsg(res.ok ? "Business hours saved." : "Failed to save hours.");
    setSaving(false);
  }

  async function addBlocked(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBlock),
    });
    const data = await res.json();
    if (res.ok && data.blockedDate) {
      setBlocked((prev) => [...prev, data.blockedDate]);
      setNewBlock({ blockedDate: "", reason: "" });
    }
  }

  async function removeBlocked(id: string) {
    const res = await fetch(`/api/admin/availability?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setBlocked((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Weekly Business Hours (UTC)
          </h3>
          <button
            type="button"
            onClick={saveHours}
            disabled={saving}
            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Hours"}
          </button>
        </div>
        {msg && (
          <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            {msg}
          </p>
        )}
        <div className="mt-4 divide-y divide-slate-100">
          {hours.map((h, idx) => (
            <div
              key={h.dayOfWeek}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
            >
              <label className="flex w-32 items-center gap-2 font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={h.isOpen}
                  onChange={(e) =>
                    setHours((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, isOpen: e.target.checked } : row
                      )
                    )
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                {DAY_NAMES[h.dayOfWeek]}
              </label>

              {h.isOpen ? (
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={h.startTime}
                    onChange={(e) =>
                      setHours((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, startTime: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <span className="text-xs text-slate-400">to</span>
                  <input
                    type="time"
                    value={h.endTime}
                    onChange={(e) =>
                      setHours((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, endTime: e.target.value } : row
                        )
                      )
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              ) : (
                <span className="text-xs font-medium text-slate-400">Closed</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
        <h3 className="font-heading text-base font-bold text-slate-900">
          Blackout Dates &amp; Holidays
        </h3>
        <form onSubmit={addBlocked} className="mt-4 space-y-2.5">
          <input
            type="date"
            required
            value={newBlock.blockedDate}
            onChange={(e) =>
              setNewBlock({ ...newBlock, blockedDate: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Reason (e.g., Company retreat)"
            value={newBlock.reason}
            onChange={(e) => setNewBlock({ ...newBlock, reason: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Block Date
          </button>
        </form>

        <div className="mt-5 divide-y divide-slate-100">
          {blocked.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-500">
              No blackout dates configured.
            </p>
          ) : (
            blocked.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">{b.blockedDate}</p>
                  <p className="text-xs text-slate-500">{b.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeBlocked(b.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
