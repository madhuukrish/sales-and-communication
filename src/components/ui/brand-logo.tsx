import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  href = "/",
  inverted = true,
  className,
}: {
  href?: string;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 focus:outline-none", className)}
    >
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 group-hover:scale-105",
          inverted
            ? "border-[#2a5448] bg-[#10b981]/15 text-[#4edea3] shadow-[0_0_20px_rgba(16,185,129,0.18)]"
            : "border-emerald-200 bg-emerald-50 text-emerald-700"
        )}
      >
        <TrendingUp className="h-4 w-4" strokeWidth={2.5} />
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={cn(
            "font-heading text-sm font-bold tracking-tight sm:text-base",
            inverted ? "text-slate-50" : "text-slate-900"
          )}
        >
          Sales &amp; Communication
        </span>
        <span
          className={cn(
            "hidden text-[10px] font-medium uppercase tracking-widest sm:block",
            inverted ? "text-[#4edea3]/80" : "text-emerald-700"
          )}
        >
          Advisory &amp; Portal
        </span>
      </span>
    </Link>
  );
}
