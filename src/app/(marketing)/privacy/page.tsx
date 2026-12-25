import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-bold text-white">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-400">Last updated: {new Date().getFullYear()}</p>
      <div className="mt-8 space-y-6 rounded-2xl border border-[#233146] bg-[#131b2e] p-8 text-sm leading-relaxed text-slate-300">
        <p>
          {siteConfig.name} respects your privacy. This policy explains how customer information collected through our website, contact form, and appointment portal is handled.
        </p>
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">Information We Collect</h2>
          <p className="mt-2 text-slate-400">
            We collect details you voluntarily submit, such as your name, email address, phone number, company name, inquiry messages, and appointment preferences.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">How We Use Information</h2>
          <p className="mt-2 text-slate-400">
            Your data is used exclusively to provide requested consultations, manage your account and bookings, respond to inquiries, and improve our services. We do not sell customer data.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">Data Security</h2>
          <p className="mt-2 text-slate-400">
            Passwords are stored using strong cryptographic hashing, sessions use secure HttpOnly cookies, and administrative access is restricted by role-based controls.
          </p>
        </div>
      </div>
    </section>
  );
}
