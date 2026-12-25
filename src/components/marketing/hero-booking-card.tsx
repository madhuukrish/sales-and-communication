"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarCheck2 } from "lucide-react";
import { cn } from "@/lib/utils";

const UPCOMING_DATES = [
  { day: "Mon", label: "Next" },
  { day: "Tue", label: "Open" },
  { day: "Wed", label: "Open" },
  { day: "Thu", label: "Fast" },
];

const TIME_SLOTS = ["10:00 AM", "02:00 PM", "04:30 PM"];

export function HeroBookingCard() {
  const [selectedDay, setSelectedDay] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState(1);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-[#24393b] bg-[#131b2e]/90 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-6"
    >
      {/* Advisor header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#1f2c42] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2f6b58] bg-[#10b981]/15 font-heading text-sm font-bold text-[#4edea3]">
            SC
          </div>
          <div>
            <p className="font-heading text-sm font-semibold text-white">
              Strategy Advisory Desk
            </p>
            <p className="text-xs text-slate-400">Live Online Scheduling</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2a5e4b] bg-[#10b981]/15 px-2.5 py-1 text-[11px] font-medium text-[#4edea3]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4edea3]" />
          Available
        </span>
      </div>

      {/* Date selector */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold uppercase tracking-wider text-slate-400">
            Select Day
          </span>
          <span className="font-medium text-[#4edea3]">30-Min Discovery Call</span>
        </div>
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {UPCOMING_DATES.map((d, idx) => {
            const active = selectedDay === idx;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setSelectedDay(idx)}
                className={cn(
                  "rounded-xl border px-2 py-2.5 text-center transition-all",
                  active
                    ? "border-[#4edea3] bg-[#10b981]/20 text-[#4edea3] shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                    : "border-[#233146] bg-[#171f33] text-slate-300 hover:border-[#3c4a42]"
                )}
              >
                <p className="text-xs font-semibold">{d.day}</p>
                <p className="mt-0.5 text-[10px] opacity-80">{d.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Time slots */}
      <div className="mt-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Available Slots (UTC)
        </p>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {TIME_SLOTS.map((slot, idx) => {
            const active = selectedSlot === idx;
            return (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(idx)}
                className={cn(
                  "rounded-xl border px-2 py-2.5 text-xs font-medium transition-all",
                  active
                    ? "border-[#4edea3] bg-[#10b981]/20 text-[#4edea3]"
                    : "border-[#233146] bg-[#171f33] text-slate-300 hover:border-[#3c4a42]"
                )}
              >
                {slot}
              </button>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <Link
        href="/portal/appointments/new"
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#10b981] px-4 py-3 text-sm font-semibold text-[#003824] shadow-[0_0_24px_rgba(16,185,129,0.26)] transition-all hover:bg-[#4edea3] active:scale-[0.98]"
      >
        <CalendarCheck2 className="h-4 w-4" />
        Confirm Session
      </Link>
      <p className="mt-2.5 text-center text-[11px] text-slate-500">
        Interactive preview — real slots load inside your client portal
      </p>
    </motion.div>
  );
}
