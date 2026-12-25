import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { formatCurrency, formatDuration } from "@/lib/utils";
import { listActiveServices } from "@/server/services/services";
import {
  HeroEntrance,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/marketing/motion";
import { HeroBookingCard } from "@/components/marketing/hero-booking-card";
import { BentoTabs } from "@/components/marketing/bento-tabs";
import { FaqAccordion } from "@/components/marketing/faq-accordion";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const allServices = await listActiveServices();
  const featuredServices = allServices.slice(0, 3);

  return (
    <>
      {/* Hero: Tech Grid + Emerald Glow + Floating Booking Card */}
      <section className="relative overflow-hidden border-b border-[#1c283d] bg-[#0b1326] bg-tech-grid">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-emerald-glow"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <HeroEntrance delay={0.04} y={14}>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#2a5e4b] bg-[#10b981]/10 px-3.5 py-1 text-xs font-medium text-[#4edea3]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4edea3]" />
                  Revenue Enablement &amp; Advisory
                </div>
              </HeroEntrance>

              <HeroEntrance delay={0.12} y={20}>
                <h1 className="mt-6 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
                  Elevate Sales &amp; Communication.{" "}
                  <span className="bg-gradient-to-r from-[#4edea3] to-[#10b981] bg-clip-text text-transparent">
                    Close Deals Faster.
                  </span>
                </h1>
              </HeroEntrance>

              <HeroEntrance delay={0.2} y={16}>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
                  {siteConfig.description}
                </p>
              </HeroEntrance>

              <HeroEntrance delay={0.28} y={14}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/register"
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#10b981] px-6 py-3.5 text-sm font-semibold text-[#003824] shadow-[0_0_28px_rgba(16,185,129,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#4edea3]"
                  >
                    Book Consultation
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/services"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#233146] bg-[#131b2e] px-6 py-3.5 text-sm font-semibold text-slate-200 transition-all hover:-translate-y-0.5 hover:border-[#3c4a42] hover:bg-[#171f33] hover:text-white"
                  >
                    Explore Services
                  </Link>
                </div>
              </HeroEntrance>

              <HeroEntrance delay={0.35} y={12}>
                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#4edea3]" />
                    Real-Time Booking Portal
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#4edea3]" />
                    Dedicated Admin Dashboard
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#4edea3]" />
                    PostgreSQL Data Storage
                  </span>
                </div>
              </HeroEntrance>
            </div>

            <HeroEntrance delay={0.22} y={24} className="lg:col-span-5">
              <HeroBookingCard />
            </HeroEntrance>
          </div>
        </div>
      </section>

      {/* Signature Middle Section: Segmented Pill Tabs + Dynamic Bento Grid */}
      <section className="border-b border-[#1c283d] bg-[#091020] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
              Enablement Architecture
            </p>
            <h2 className="mt-2.5 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Precision Frameworks for Every Stage of Revenue
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Switch between programs below to explore how we align teams, train leaders, and manage engagements.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-9">
            <BentoTabs />
          </Reveal>
        </div>
      </section>

      {/* Live Services Preview from PostgreSQL */}
      <section className="border-b border-[#1c283d] bg-[#0b1326] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
                Featured Programs
              </p>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Bookable Advisory Services
              </h2>
            </div>
            <Link
              href="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#4edea3] hover:text-[#6ffbbe]"
            >
              View all services
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <StaggerGrid className="mt-10 grid gap-5 md:grid-cols-3">
            {featuredServices.map((service) => (
              <StaggerItem key={service.id}>
                <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#233146] bg-[#131b2e] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#2f6b58] hover:shadow-[0_16px_40px_rgba(0,0,0,0.3)]">
                  <div>
                    <span className="inline-flex rounded-full border border-[#2a5e4b] bg-[#10b981]/10 px-3 py-1 text-[11px] font-semibold text-[#4edea3]">
                      {service.category}
                    </span>
                    <h3 className="mt-4 font-heading text-xl font-bold text-white">
                      {service.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                      {service.shortDescription}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#1f2c42] pt-4">
                    <div className="text-sm">
                      <span className="font-semibold text-white">
                        {service.priceCents === 0
                          ? "Complimentary"
                          : formatCurrency(service.priceCents, service.currency)}
                      </span>
                      <span className="ml-2 inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDuration(service.durationMinutes)}
                      </span>
                    </div>
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#4edea3] hover:text-[#6ffbbe]"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Measurable Results Cards */}
      <section className="border-b border-[#1c283d] bg-[#060e20] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StaggerGrid className="grid gap-5 md:grid-cols-3">
            {[
              {
                tag: "Conversion Impact",
                value: siteConfig.stats[1].value,
                title: "Close-Rate Focus",
                desc: "Every session maps directly to sharper discovery calls, clearer positioning, and stronger deal progression.",
              },
              {
                tag: "Reach & Trust",
                value: siteConfig.stats[0].value,
                title: "Teams Equipped",
                desc: "Structured frameworks built for founder-led firms, mid-market sales teams, and growing client organizations.",
              },
              {
                tag: "Client Satisfaction",
                value: siteConfig.stats[2].value,
                title: "Practical Coaching",
                desc: "Actionable scorecards, scripts, and follow-up reviews instead of abstract theory slides.",
              },
            ].map((card) => (
              <StaggerItem key={card.title}>
                <div className="h-full rounded-2xl border border-[#233146] bg-[#131b2e] p-7 transition-colors hover:border-[#2f6b58]">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
                    {card.tag}
                  </p>
                  <p className="mt-3 font-heading text-4xl font-bold tracking-tight text-white">
                    {card.value}
                  </p>
                  <h3 className="mt-1 font-heading text-lg font-semibold text-slate-200">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {card.desc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-[#0b1326] py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
              Questions &amp; Clarity
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white">
              Frequently Asked Questions
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="mt-10">
            <FaqAccordion items={siteConfig.faqs} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
