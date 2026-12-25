"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Compass,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TabId = "advisory" | "workshops" | "coaching" | "portal";

interface BentoContent {
  label: string;
  badge: string;
  title: string;
  description: string;
  chartTitle: string;
  chartDelta: string;
  bars: Array<{ label: string; height: number }>;
  metricLabel: string;
  metricValue: string;
  metricNote: string;
  features: Array<{
    title: string;
    desc: string;
    icon: "message" | "users" | "chart" | "calendar" | "shield" | "compass";
  }>;
  ctaHref: string;
  ctaLabel: string;
}

const BENTO_DATA: Record<TabId, BentoContent> = {
  advisory: {
    label: "Advisory",
    badge: "Executive Advisory",
    title: "Revenue Messaging & Deal Strategy",
    description:
      "Align leadership, sales, and client delivery around one sharp narrative that shortens cycles and builds buyer trust from the first call.",
    chartTitle: "Pipeline Velocity Index",
    chartDelta: "Illustrative Trend",
    bars: [
      { label: "M1", height: 28 },
      { label: "M2", height: 42 },
      { label: "M3", height: 58 },
      { label: "M4", height: 70 },
      { label: "M5", height: 84 },
      { label: "M6", height: 96 },
    ],
    metricLabel: "Win-Rate Lift",
    metricValue: "+34%",
    metricNote: "Sample benchmark target across structured B2B advisory programs.",
    features: [
      {
        title: "Discovery Call Design",
        desc: "Structured questioning frameworks that uncover real buyer priorities early.",
        icon: "message",
      },
      {
        title: "Stakeholder Alignment",
        desc: "Clear mutual action plans that keep multi-decision deals moving forward.",
        icon: "users",
      },
      {
        title: "Funnel Diagnostics",
        desc: "Pinpoint messaging gaps and drop-off points across every deal stage.",
        icon: "chart",
      },
    ],
    ctaHref: "/services",
    ctaLabel: "Explore Advisory Services",
  },
  workshops: {
    label: "Workshops",
    badge: "Team Enablement",
    title: "Interactive B2B Sales Workshops",
    description:
      "Hands-on group sessions where teams practice real discovery, objection handling, and value defense scenarios tailored to your business.",
    chartTitle: "Team Readiness Progression",
    chartDelta: "Post-Workshop",
    bars: [
      { label: "W1", height: 32 },
      { label: "W2", height: 48 },
      { label: "W3", height: 64 },
      { label: "W4", height: 76 },
      { label: "W5", height: 88 },
      { label: "W6", height: 94 },
    ],
    metricLabel: "Team Participation",
    metricValue: "100%",
    metricNote: "Practical live role-plays with reusable playbooks and scorecards.",
    features: [
      {
        title: "Real Deal Role-Play",
        desc: "Practice conversations built directly from your team's live pipeline.",
        icon: "compass",
      },
      {
        title: "Objection Playbooks",
        desc: "Respond to pricing and timing pushback with calm, value-first clarity.",
        icon: "message",
      },
      {
        title: "Manager Scorecards",
        desc: "Keep coaching consistent long after workshop day concludes.",
        icon: "chart",
      },
    ],
    ctaHref: "/services",
    ctaLabel: "View Workshop Options",
  },
  coaching: {
    label: "Coaching",
    badge: "1-on-1 Leadership",
    title: "Executive Communication Coaching",
    description:
      "Focused coaching for founders, directors, and sales leaders preparing for boardroom updates, keynotes, and high-stakes client negotiations.",
    chartTitle: "Presentation Clarity Score",
    chartDelta: "Session Growth",
    bars: [
      { label: "S1", height: 38 },
      { label: "S2", height: 52 },
      { label: "S3", height: 66 },
      { label: "S4", height: 78 },
      { label: "S5", height: 86 },
      { label: "S6", height: 95 },
    ],
    metricLabel: "Session Format",
    metricValue: "60 min",
    metricNote: "Flexible virtual or onsite sessions booked through the portal.",
    features: [
      {
        title: "Narrative Architecture",
        desc: "Structure pitches and updates so decision-makers act with confidence.",
        icon: "message",
      },
      {
        title: "Executive Presence",
        desc: "Refine pacing, framing, and Q&A handling under high-pressure moments.",
        icon: "users",
      },
      {
        title: "Feedback Recordings",
        desc: "Receive concise, actionable takeaways after every mock session.",
        icon: "chart",
      },
    ],
    ctaHref: "/portal/appointments/new",
    ctaLabel: "Book Coaching Session",
  },
  portal: {
    label: "Client Portal",
    badge: "Built-In Platform",
    title: "Self-Service Booking & Admin Portal",
    description:
      "Every client gets a private portal to reserve open slots, manage upcoming sessions, and update contact details—powered by your local PostgreSQL database.",
    chartTitle: "Portal Capabilities",
    chartDelta: "All-in-One",
    bars: [
      { label: "Auth", height: 88 },
      { label: "Book", height: 94 },
      { label: "CRM", height: 82 },
      { label: "Note", height: 78 },
      { label: "CSV", height: 86 },
      { label: "API", height: 92 },
    ],
    metricLabel: "Data Isolation",
    metricValue: "100%",
    metricNote: "Role-based access protects customer records and admin controls.",
    features: [
      {
        title: "Live Slot Scheduling",
        desc: "Customers only see open hours with automatic double-booking prevention.",
        icon: "calendar",
      },
      {
        title: "Secure Auth & Roles",
        desc: "Hashed passwords, HttpOnly sessions, and protected admin dashboards.",
        icon: "shield",
      },
      {
        title: "Customer Records",
        desc: "Manage profiles, notes, booking history, and CSV exports in one place.",
        icon: "users",
      },
    ],
    ctaHref: "/register",
    ctaLabel: "Open Client Portal",
  },
};

const ICON_MAP = {
  message: MessageSquare,
  users: Users,
  chart: BarChart3,
  calendar: Calendar,
  shield: ShieldCheck,
  compass: Compass,
};

const TABS: TabId[] = ["advisory", "workshops", "coaching", "portal"];

export function BentoTabs() {
  const [activeTab, setActiveTab] = useState<TabId>("advisory");
  const current = BENTO_DATA[activeTab];

  return (
    <div>
      {/* Centered Segmented Pill Tab Bar */}
      <div className="flex justify-center">
        <div
          className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-[#233146] bg-[#131b2e] p-1.5"
          role="tablist"
          aria-label="Program categories"
        >
          {TABS.map((id) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:px-5 sm:text-sm",
                  active ? "text-[#003824]" : "text-slate-400 hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="bento-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#10b981] shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                  />
                )}
                <span className="relative z-10">{BENTO_DATA[id].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Bento Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 grid gap-4 lg:grid-cols-12"
        >
          {/* Main wide Bento Card with mini bar chart */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#233146] bg-[#131b2e] p-6 transition-colors hover:border-[#2f6b58] lg:col-span-8 sm:p-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex rounded-full border border-[#2a5e4b] bg-[#10b981]/10 px-3 py-1 text-[11px] font-semibold text-[#4edea3]">
                    {current.badge}
                  </span>
                  <h3 className="mt-3 font-heading text-2xl font-bold text-white">
                    {current.title}
                  </h3>
                </div>
                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#24393b] bg-[#171f33] text-[#4edea3] sm:flex">
                  <TrendingUp className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                {current.description}
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-[#1f2c42] bg-[#0b1326]/90 p-4">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold uppercase tracking-wider text-slate-400">
                  {current.chartTitle}
                </span>
                <span className="font-semibold text-[#4edea3]">{current.chartDelta}</span>
              </div>
              <div className="mt-4 flex h-24 items-end gap-2.5 sm:gap-3">
                {current.bars.map((bar, idx) => (
                  <div key={bar.label} className="flex flex-1 flex-col items-center gap-1.5">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${bar.height}%` }}
                      transition={{
                        duration: 0.48,
                        delay: idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={cn(
                        "w-full rounded-t-md",
                        idx >= current.bars.length - 2
                          ? "bg-gradient-to-t from-[#059669] to-[#4edea3]"
                          : idx >= 2
                          ? "bg-[#10b981]/55"
                          : "bg-[#222a3d]"
                      )}
                    />
                    <span className="text-[10px] text-slate-500">{bar.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Metric Bento Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#233146] bg-[#131b2e] p-6 transition-colors hover:border-[#2f6b58] lg:col-span-4 sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  {current.metricLabel}
                </span>
                <TrendingUp className="h-4 w-4 text-[#4edea3]" />
              </div>
              <p className="mt-3 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {current.metricValue}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                {current.metricNote}
              </p>
            </div>

            <div className="mt-6">
              {/* Subtle animated emerald sparkline */}
              <svg
                viewBox="0 0 220 56"
                className="h-14 w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="scSparkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4edea3" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#4edea3" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,48 L44,40 L88,42 L132,26 L176,18 L220,8 L220,56 L0,56 Z"
                  fill="url(#scSparkGrad)"
                />
                <motion.path
                  d="M0,48 L44,40 L88,42 L132,26 L176,18 L220,8"
                  fill="none"
                  stroke="#4edea3"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
                <circle cx="220" cy="8" r="4" fill="#4edea3" />
              </svg>

              <Link
                href={current.ctaHref}
                className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#2f6b58] bg-[#10b981]/10 px-4 py-2.5 text-sm font-semibold text-[#4edea3] transition-colors hover:bg-[#10b981] hover:text-[#003824]"
              >
                {current.ctaLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Bottom 3 Feature Bento Cards */}
          {current.features.map((feat) => {
            const Icon = ICON_MAP[feat.icon];
            return (
              <div
                key={feat.title}
                className="group rounded-2xl border border-[#233146] bg-[#131b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#2f6b58] lg:col-span-4"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#24393b] bg-[#10b981]/10 text-[#4edea3] transition-transform duration-300 group-hover:scale-110">
                  <Icon className="h-5 w-5" />
                </span>
                <h4 className="mt-4 font-heading text-base font-bold text-white">
                  {feat.title}
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
