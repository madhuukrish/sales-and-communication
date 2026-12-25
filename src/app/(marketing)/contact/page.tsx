import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { ContactForm } from "@/components/marketing/contact-form";
import { HeroEntrance, Reveal } from "@/components/marketing/motion";
import { getAppSettings } from "@/server/services/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Get in touch with ${siteConfig.name} for consultations, workshops, and custom sales communication programs.`,
};

export default async function ContactPage() {
  const settings = await getAppSettings();

  return (
    <>
      <section className="border-b border-[#1c283d] bg-[#0b1326] bg-tech-grid py-20">
        <HeroEntrance className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
            Contact Us
          </p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Let&apos;s start a conversation about your goals.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-400 sm:text-lg">
            Send us a message using the form below. Every inquiry is saved securely and reviewed directly by our advisory team.
          </p>
        </HeroEntrance>
      </section>

      <section className="bg-[#091020] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <Reveal delay={0.05} className="lg:col-span-5">
            <div className="rounded-2xl border border-[#233146] bg-[#131b2e] p-7">
              <h2 className="font-heading text-xl font-bold text-white">
                Contact Information
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Reach out directly or schedule a session anytime through the customer portal.
              </p>

              <ul className="mt-6 space-y-5 text-sm">
                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2a5e4b] bg-[#10b981]/10 text-[#4edea3]">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">Email</p>
                    <p className="text-slate-400">{settings.businessEmail}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2a5e4b] bg-[#10b981]/10 text-[#4edea3]">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">Phone</p>
                    <p className="text-slate-400">{settings.businessPhone}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2a5e4b] bg-[#10b981]/10 text-[#4edea3]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">Office</p>
                    <p className="text-slate-400">{settings.businessAddress}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2a5e4b] bg-[#10b981]/10 text-[#4edea3]">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">Business Hours</p>
                    <p className="text-slate-400">{siteConfig.officeHours}</p>
                  </div>
                </li>
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.14} className="lg:col-span-7">
            <div className="rounded-2xl border border-[#233146] bg-[#131b2e] p-7 sm:p-9">
              <h2 className="font-heading text-2xl font-bold text-white">
                Send a Message
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Fields marked with * are required. We typically respond within one business day.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
