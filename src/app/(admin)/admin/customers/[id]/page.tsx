import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { CustomerDetailClient } from "@/components/admin/customer-detail-client";
import { getDb } from "@/server/db";
import { customerNotes, users } from "@/server/db/schema";
import { listAppointmentsDetailed } from "@/server/services/appointments";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await getDb();

  const [customer] = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      companyName: users.companyName,
      status: users.status,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!customer) notFound();

  const [appointments, notes] = await Promise.all([
    listAppointmentsDetailed({ customerId: id }),
    db
      .select({
        id: customerNotes.id,
        note: customerNotes.note,
        createdAt: customerNotes.createdAt,
      })
      .from(customerNotes)
      .where(eq(customerNotes.customerId, id))
      .orderBy(desc(customerNotes.createdAt)),
  ]);

  return (
    <CustomerDetailClient
      customer={customer}
      appointments={appointments.map((a) => ({
        id: a.id,
        serviceName: a.serviceName,
        scheduledStart: a.scheduledStart.toISOString(),
        status: a.status,
      }))}
      notes={notes.map((n) => ({
        ...n,
        createdAt: n.createdAt.toISOString(),
      }))}
    />
  );
}
