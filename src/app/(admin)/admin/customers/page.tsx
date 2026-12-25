import { desc, eq } from "drizzle-orm";
import { CustomersManager } from "@/components/admin/customers-manager";
import { getDb } from "@/server/db";
import { appointments, users } from "@/server/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const db = await getDb();
  const [customers, allAppts] = await Promise.all([
    db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        companyName: users.companyName,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.role, "customer"))
      .orderBy(desc(users.createdAt)),
    db.select({ customerId: appointments.customerId }).from(appointments),
  ]);

  const countMap = new Map<string, number>();
  for (const a of allAppts) {
    countMap.set(a.customerId, (countMap.get(a.customerId) ?? 0) + 1);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Customer Management
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Search, create, update, export, and inspect customer records stored in PostgreSQL.
        </p>
      </div>
      <CustomersManager
        initialCustomers={customers.map((c) => ({
          ...c,
          createdAt: c.createdAt.toISOString(),
          appointmentCount: countMap.get(c.id) ?? 0,
        }))}
      />
    </div>
  );
}
