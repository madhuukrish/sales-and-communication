"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export function InquiriesManager({
  initialInquiries,
}: {
  initialInquiries: InquiryRow[];
}) {
  const [inquiries, setInquiries] = useState(initialInquiries);

  async function updateStatus(id: string, status: string) {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status } : i))
      );
    }
  }

  return (
    <div className="space-y-4">
      {inquiries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No contact form inquiries yet.
        </div>
      ) : (
        inquiries.map((inq) => (
          <article
            key={inq.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-heading text-base font-bold text-slate-900">
                    {inq.subject}
                  </h3>
                  <StatusBadge status={inq.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  From <strong className="text-slate-700">{inq.name}</strong> ({inq.email})
                  {inq.company ? ` • ${inq.company}` : ""}
                  {inq.phone ? ` • ${inq.phone}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">
                  {formatDateTime(inq.createdAt, "UTC")}
                </span>
                <select
                  value={inq.status}
                  onChange={(e) => updateStatus(inq.id, e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {inq.message}
            </p>
          </article>
        ))
      )}
    </div>
  );
}
