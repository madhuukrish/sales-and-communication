import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold text-white">Terms of Service</h1>
      <p className="mt-2 text-sm text-slate-400">Last updated: {new Date().getFullYear()}</p>
      <div className="mt-8 space-y-6 rounded-2xl border border-[#233146] bg-[#131b2e] p-8 text-sm leading-relaxed text-slate-300">
        <p>
          By accessing the {siteConfig.name} website and client portal, you agree to use the platform responsibly and provide accurate account and booking details.
        </p>
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">Appointments &amp; Cancellations</h2>
          <p className="mt-2 text-slate-400">
            Bookings are subject to availability and configured notice periods. Customers may reschedule or cancel appointments directly in their portal within the allowed notice window.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">Account Responsibility</h2>
          <p className="mt-2 text-slate-400">
            You are responsible for maintaining the confidentiality of your login credentials and notifying us immediately of any unauthorized access.
          </p>
        </div>
      </div>
    </section>
  );
}
