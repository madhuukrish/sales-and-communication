"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { formatCurrency, formatDuration } from "@/lib/utils";

interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  description: string;
  durationMinutes: number;
  priceCents: number | null;
  currency: string;
  isActive: boolean;
  sortOrder: number;
}

export function ServicesManager({
  initialServices,
}: {
  initialServices: ServiceItem[];
}) {
  const [services, setServices] = useState(initialServices);
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    category: "Sales Enablement",
    shortDescription: "",
    description: "",
    durationMinutes: 60,
    priceDollars: "350",
    deliverablesText: "",
    isActive: true,
    sortOrder: 10,
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const deliverables = form.deliverablesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        category: form.category,
        shortDescription: form.shortDescription,
        description: form.description,
        durationMinutes: Number(form.durationMinutes),
        priceDollars: form.priceDollars === "" ? null : Number(form.priceDollars),
        deliverables,
        isActive: form.isActive,
        sortOrder: Number(form.sortOrder),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not create service.");
      return;
    }
    setServices((prev) => [...prev, data.service]);
    setShowAdd(false);
    setForm({
      name: "",
      category: "Sales Enablement",
      shortDescription: "",
      description: "",
      durationMinutes: 60,
      priceDollars: "350",
      deliverablesText: "",
      isActive: true,
      sortOrder: 10,
    });
  }

  async function toggleActive(svc: ServiceItem) {
    const res = await fetch(`/api/admin/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: svc.name,
        slug: svc.slug,
        category: svc.category,
        shortDescription: svc.shortDescription,
        description: svc.description,
        durationMinutes: svc.durationMinutes,
        priceDollars: svc.priceCents === null ? null : svc.priceCents / 100,
        currency: svc.currency,
        isActive: !svc.isActive,
        sortOrder: svc.sortOrder,
        deliverables: [],
      }),
    });
    if (res.ok) {
      setServices((prev) =>
        prev.map((s) => (s.id === svc.id ? { ...s, isActive: !s.isActive } : s))
      );
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this service?")) return;
    const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Unable to delete service.");
      return;
    }
    setServices((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAdd ? "Close" : "Add Service"}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
        >
          <h3 className="font-heading text-base font-bold text-slate-900">
            Create New Service
          </h3>
          {error && (
            <p className="rounded-lg bg-rose-50 px-3.5 py-2 text-sm text-rose-700">{error}</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              required
              placeholder="Service name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm lg:col-span-2"
            />
            <input
              required
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              min={15}
              max={480}
              placeholder="Duration (min)"
              value={form.durationMinutes}
              onChange={(e) =>
                setForm({ ...form, durationMinutes: Number(e.target.value) })
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            required
            placeholder="Short summary (shown on cards) *"
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Full service description *"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="number"
              min={0}
              placeholder="Price in USD (leave blank for custom quote)"
              value={form.priceDollars}
              onChange={(e) => setForm({ ...form, priceDollars: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Deliverables (one per line)"
              value={form.deliverablesText}
              onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Save Service
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {services.map((svc) => (
          <div
            key={svc.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                    {svc.category}
                  </span>
                  <h3 className="mt-1 font-heading text-lg font-bold text-slate-900">
                    {svc.name}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    svc.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {svc.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{svc.shortDescription}</p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="text-sm">
                <span className="font-semibold text-slate-900">
                  {svc.priceCents === 0
                    ? "Complimentary"
                    : formatCurrency(svc.priceCents, svc.currency)}
                </span>
                <span className="ml-2 text-xs text-slate-500">
                  {formatDuration(svc.durationMinutes)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleActive(svc)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {svc.isActive ? "Disable" : "Enable"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(svc.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Delete service"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
