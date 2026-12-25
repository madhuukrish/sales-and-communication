"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { cn, formatCurrency, formatDuration } from "@/lib/utils";

interface ServiceOption {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  durationMinutes: number;
  priceCents: number | null;
  currency: string;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

function getDefaultDate(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1);
  if (d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 2);
  return d.toISOString().slice(0, 10);
}

export function BookingWizard({
  services,
  initialServiceId,
}: {
  services: ServiceOption[];
  initialServiceId?: string;
}) {
  const router = useRouter();
  const [selectedServiceId, setSelectedServiceId] = useState(
    services.some((s) => s.id === initialServiceId)
      ? (initialServiceId as string)
      : (services[0]?.id ?? "")
  );
  const [date, setDate] = useState(getDefaultDate);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  const selectedService = services.find((s) => s.id === selectedServiceId);

  useEffect(() => {
    if (!selectedServiceId || !date) return;
    let active = true;
    setLoadingSlots(true);
    setSelectedSlot("");
    setBlockedReason(null);
    setError(null);

    fetch(
      `/api/availability?serviceId=${encodeURIComponent(
        selectedServiceId
      )}&date=${encodeURIComponent(date)}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.error) {
          setError(data.error);
          setSlots([]);
        } else {
          setSlots(data.slots || []);
          setBlockedReason(data.blockedReason || null);
        }
      })
      .catch(() => {
        if (active) setError("Could not load available slots.");
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [selectedServiceId, date]);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlot) {
      setError("Please select an available time slot.");
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedServiceId,
          date,
          startTime: selectedSlot,
          timezone: "UTC",
          customerNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking failed. Please try another slot.");
        return;
      }
      setBooked(true);
      setTimeout(() => {
        router.push("/portal/appointments");
        router.refresh();
      }, 1200);
    } catch {
      setError("Network error while booking.");
    } finally {
      setSubmitting(false);
    }
  }

  if (booked) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h2 className="mt-4 font-heading text-2xl font-bold text-slate-900">
          Appointment Scheduled!
        </h2>
        <p className="mt-2 text-sm text-slate-700">
          Your booking for <strong>{selectedService?.name}</strong> on{" "}
          <strong>{date}</strong> at <strong>{selectedSlot} UTC</strong> has been saved.
        </p>
        <p className="mt-3 text-xs text-slate-500">Redirecting to your appointments...</p>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={handleConfirm} className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {/* Step 1: Select Service */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-base font-bold text-slate-900">
            1. Choose a Service
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {services.map((svc) => {
              const active = svc.id === selectedServiceId;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setSelectedServiceId(svc.id)}
                  className={cn(
                    "flex flex-col rounded-xl border p-4 text-left transition-all",
                    active
                      ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  )}
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                    {svc.category}
                  </span>
                  <span className="mt-1 font-heading text-sm font-bold text-slate-900">
                    {svc.name}
                  </span>
                  <span className="mt-2 flex items-center justify-between text-xs text-slate-600">
                    <span>{formatDuration(svc.durationMinutes)}</span>
                    <span className="font-semibold text-slate-900">
                      {svc.priceCents === 0
                        ? "Free"
                        : formatCurrency(svc.priceCents, svc.currency)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Date & Time */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-heading text-base font-bold text-slate-900">
              2. Pick Date &amp; Time (UTC)
            </h2>
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="mt-5">
            {loadingSlots ? (
              <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking available slots...
              </div>
            ) : blockedReason ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Unavailable on this date: {blockedReason}. Please choose another day.
              </div>
            ) : slots.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                We are closed on this day. Please select a weekday (Monday–Friday).
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                {slots.map((slot) => {
                  const selected = selectedSlot === slot.startTime;
                  return (
                    <button
                      key={slot.startTime}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.startTime)}
                      className={cn(
                        "min-h-[44px] rounded-lg border px-2 py-2 text-sm font-medium transition-all",
                        !slot.available
                          ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through"
                          : selected
                          ? "border-blue-700 bg-blue-700 text-white shadow-sm"
                          : "border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50"
                      )}
                    >
                      {slot.startTime}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Notes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-base font-bold text-slate-900">
            3. Add Optional Notes
          </h2>
          <textarea
            rows={3}
            value={customerNotes}
            onChange={(e) => setCustomerNotes(e.target.value)}
            placeholder="Share your goals, key questions, or team context ahead of the session..."
            className="mt-3 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {/* Summary */}
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:col-span-4">
        <h3 className="font-heading text-base font-bold text-slate-900">
          Booking Summary
        </h3>
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Service</p>
            <p className="font-semibold text-slate-900">
              {selectedService?.name ?? "—"}
            </p>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Clock className="h-4 w-4 text-blue-600" />
            {selectedService ? formatDuration(selectedService.durationMinutes) : "—"}
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className="h-4 w-4 text-blue-600" />
            {date} {selectedSlot ? `at ${selectedSlot} UTC` : "(select a time)"}
          </div>
          <div className="border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">Estimated Fee</p>
            <p className="font-heading text-xl font-bold text-slate-900">
              {selectedService?.priceCents === 0
                ? "Complimentary"
                : formatCurrency(
                    selectedService?.priceCents,
                    selectedService?.currency
                  )}
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !selectedSlot}
          className="mt-5 w-full rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Confirming..." : "Confirm Appointment"}
        </button>
      </aside>
    </form>
  );
}
