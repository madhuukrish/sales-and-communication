import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  completed: "bg-blue-50 text-blue-700 ring-blue-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  no_show: "bg-slate-100 text-slate-700 ring-slate-200",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
  lead: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  new: "bg-blue-50 text-blue-700 ring-blue-200",
  in_progress: "bg-amber-50 text-amber-800 ring-amber-200",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const LABELS: Record<string, string> = {
  no_show: "No show",
  in_progress: "In progress",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const style =
    STATUS_STYLES[status] ?? "bg-slate-100 text-slate-700 ring-slate-200";
  const label =
    LABELS[status] ?? status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        style,
        className
      )}
    >
      {label}
    </span>
  );
}
