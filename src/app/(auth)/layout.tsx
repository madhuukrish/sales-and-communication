import Link from "next/link";
import { ShieldCheck, CalendarCheck2, Users } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      <div className="hidden flex-col justify-between border-r border-[#1c283d] bg-[#060e20] bg-tech-grid p-10 text-white lg:col-span-5 lg:flex">
        <BrandLogo inverted />
        <div className="space-y-6">
          <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight">
            Your hub for consultations, playbooks, and client progress.
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Access upcoming appointments, manage bookings, and collaborate seamlessly with the Sales and Communication team.
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-3">
              <CalendarCheck2 className="h-5 w-5 text-[#4edea3]" />
              Real-time appointment scheduling &amp; updates
            </li>
            <li className="flex items-center gap-3">
              <Users className="h-5 w-5 text-[#4edea3]" />
              Dedicated customer &amp; admin management portals
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-[#4edea3]" />
              Secure session-based authentication &amp; privacy
            </li>
          </ul>
        </div>
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Sales and Communication. All rights reserved.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center bg-[#0b1326] px-4 py-12 sm:px-6 lg:col-span-7">
        <div className="mb-8 lg:hidden">
          <BrandLogo inverted />
        </div>
        <div className="w-full max-w-md rounded-2xl border border-[#233146] bg-white p-7 text-slate-900 shadow-2xl sm:p-8">
          {children}
        </div>
        <Link
          href="/"
          className="mt-6 text-xs font-medium text-slate-400 hover:text-[#4edea3]"
        >
          ← Back to website
        </Link>
      </div>
    </div>
  );
}
