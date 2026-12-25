import { desc } from "drizzle-orm";
import { InquiriesManager } from "@/components/admin/inquiries-manager";
import { getDb } from "@/server/db";
import { contactInquiries } from "@/server/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(contactInquiries)
    .orderBy(desc(contactInquiries.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Contact Inquiries
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Review and track messages submitted through the public Contact page.
        </p>
      </div>
      <InquiriesManager
        initialInquiries={rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
