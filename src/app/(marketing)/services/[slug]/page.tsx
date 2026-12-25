import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Clock } from "lucide-react";
import { formatCurrency, formatDuration, safeJsonParse } from "@/lib/utils";
import { getServiceBySlug } from "@/server/services/services";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const deliverables = safeJsonParse<string[]>(service.deliverables, []);

  return (
    <section className="min-h-[70vh] bg-[#0b1326] py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-[#4edea3]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all services
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#233146] bg-[#131b2e] p-8 lg:col-span-2">
            <span className="inline-flex rounded-full border border-[#2a5e4b] bg-[#10b981]/10 px-3 py-1 text-[11px] font-semibold text-[#4edea3]">
              {service.category}
            </span>
            <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {service.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              {service.description}
            </p>

            {deliverables.length > 0 && (
              <div className="mt-8 border-t border-[#1f2c42] pt-7">
                <h2 className="font-heading text-lg font-bold text-white">
                  Key Deliverables &amp; Outcomes
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-xl border border-[#1f2c42] bg-[#0b1326] p-3.5 text-sm text-slate-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4edea3]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="h-fit rounded-2xl border border-[#233146] bg-[#131b2e] p-7">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Investment
            </p>
            <p className="mt-1 font-heading text-3xl font-bold text-white">
              {service.priceCents === 0
                ? "Complimentary"
                : formatCurrency(service.priceCents, service.currency)}
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-300">
              <Clock className="h-4 w-4 text-[#4edea3]" />
              Session duration: {formatDuration(service.durationMinutes)}
            </div>
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-300">
              <Calendar className="h-4 w-4 text-[#4edea3]" />
              Flexible virtual or onsite scheduling
            </div>

            <Link
              href={`/portal/appointments/new?serviceId=${service.id}`}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10b981] px-5 py-3 text-sm font-semibold text-[#003824] transition-colors hover:bg-[#4edea3]"
            >
              Book Appointment
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-[#233146] bg-[#171f33] px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-[#3c4a42] hover:text-white"
            >
              Ask a Question
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
