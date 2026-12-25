import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { formatCurrency, formatDuration, safeJsonParse } from "@/lib/utils";
import { listActiveServices } from "@/server/services/services";
import {
  HeroEntrance,
  StaggerGrid,
  StaggerItem,
} from "@/components/marketing/motion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description: `Explore sales enablement, communication coaching, and workshop services offered by ${siteConfig.name}.`,
};

export default async function ServicesPage() {
  const services = await listActiveServices();

  return (
    <>
      <section className="border-b border-[#1c283d] bg-[#0b1326] bg-tech-grid py-20">
        <HeroEntrance className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
            Our Services
          </p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Structured programs tailored to your stage of growth.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Choose from focused strategy audits, one-on-one executive coaching, or hands-on team workshops. Every service can be booked online through your customer portal.
          </p>
        </HeroEntrance>
      </section>

      <section className="bg-[#091020] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {services.length === 0 ? (
            <div className="rounded-2xl border border-[#233146] bg-[#131b2e] p-12 text-center">
              <p className="text-slate-400">
                Services are being updated. Please check back shortly or contact us directly.
              </p>
            </div>
          ) : (
            <StaggerGrid className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
              {services.map((service) => {
                const deliverables = safeJsonParse<string[]>(service.deliverables, []);
                return (
                  <StaggerItem key={service.id}>
                    <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#233146] bg-[#131b2e] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#2f6b58] hover:shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full border border-[#2a5e4b] bg-[#10b981]/10 px-3 py-1 text-[11px] font-semibold text-[#4edea3]">
                            {service.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDuration(service.durationMinutes)}
                          </span>
                        </div>

                        <h2 className="mt-4 font-heading text-xl font-bold text-white">
                          {service.name}
                        </h2>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                          {service.shortDescription}
                        </p>

                        {deliverables.length > 0 && (
                          <ul className="mt-5 space-y-2 border-t border-[#1f2c42] pt-4">
                            {deliverables.slice(0, 3).map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 text-xs text-slate-300"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4edea3]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-7 border-t border-[#1f2c42] pt-5">
                        <div className="flex items-baseline justify-between">
                          <span className="font-heading text-xl font-bold text-white">
                            {service.priceCents === 0
                              ? "Complimentary"
                              : formatCurrency(service.priceCents, service.currency)}
                          </span>
                          <Link
                            href={`/services/${service.slug}`}
                            className="text-xs font-semibold text-slate-400 hover:text-[#4edea3]"
                          >
                            Learn more →
                          </Link>
                        </div>
                        <Link
                          href={`/portal/appointments/new?serviceId=${service.id}`}
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10b981] px-4 py-2.5 text-sm font-semibold text-[#003824] transition-all hover:bg-[#4edea3] active:scale-[0.98]"
                        >
                          Book This Service
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          )}
        </div>
      </section>
    </>
  );
}
