import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Target } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import {
  HeroEntrance,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/marketing/motion";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about ${siteConfig.name}, our mission, values, and leadership team.`,
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-[#1c283d] bg-[#0b1326] bg-tech-grid py-20">
        <HeroEntrance className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
            About {siteConfig.name}
          </p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl">
            We help businesses communicate with clarity and sell with integrity.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Founded to bridge the gap between strong products and persuasive client conversations, we partner with leadership and revenue teams to build repeatable, buyer-centric sales systems.
          </p>
        </HeroEntrance>
      </section>

      <section className="border-b border-[#1c283d] bg-[#091020] py-20">
        <StaggerGrid className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <StaggerItem>
            <div className="h-full rounded-2xl border border-[#233146] bg-[#131b2e] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#2f6b58]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2a5e4b] bg-[#10b981]/15 text-[#4edea3]">
                <Target className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-heading text-2xl font-bold text-white">
                Our Mission
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Equip every client-facing professional with practical messaging frameworks, structured discovery habits, and confident presentation skills that turn complex value into clear business decisions.
              </p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="h-full rounded-2xl border border-[#233146] bg-[#131b2e] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#2f6b58]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#233146] bg-[#171f33] text-[#4edea3]">
                <Compass className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-heading text-2xl font-bold text-white">
                Our Approach
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Rather than generic motivation, we audit your real customer conversations, align leadership around one clear narrative, and reinforce new behaviors through hands-on coaching and measurable KPIs.
              </p>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </section>

      <section className="border-b border-[#1c283d] bg-[#0b1326] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
              Core Values
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white">
              Principles that guide every engagement
            </h2>
          </Reveal>

          <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.values.map((val) => (
              <StaggerItem key={val.title}>
                <div className="h-full rounded-2xl border border-[#233146] bg-[#131b2e] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#2f6b58]">
                  <CheckCircle2 className="h-5 w-5 text-[#4edea3]" />
                  <h3 className="mt-4 font-heading text-lg font-bold text-white">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {val.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <section className="bg-[#060e20] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4edea3]">
              Leadership
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white">
              Meet the advisory team
            </h2>
          </Reveal>

          <StaggerGrid className="mt-10 grid gap-5 md:grid-cols-3">
            {siteConfig.team.map((member) => (
              <StaggerItem key={member.name}>
                <article className="h-full rounded-2xl border border-[#233146] bg-[#131b2e] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#2f6b58]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#2a5e4b] bg-[#10b981]/15 font-heading text-lg font-bold text-[#4edea3]">
                    {member.initials}
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-bold text-white">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#4edea3]">
                    {member.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {member.bio}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <Reveal delay={0.1}>
            <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#2a5e4b] bg-gradient-to-r from-[#131b2e] to-[#0f2422] p-8 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-heading text-xl font-bold text-white">
                  Want to discuss your team&apos;s goals?
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Schedule a discovery consultation directly through our client portal.
                </p>
              </div>
              <Link
                href="/portal/appointments/new"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#10b981] px-5 py-3 text-sm font-semibold text-[#003824] transition-colors hover:bg-[#4edea3]"
              >
                Book Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
