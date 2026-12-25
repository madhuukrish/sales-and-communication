import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { customerUpsertSchema, getFirstZodError } from "@/lib/schemas";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import {
  contactInquiries,
  customerNotes,
  users,
} from "@/server/db/schema";
import { listAppointmentsDetailed } from "@/server/services/appointments";
import { recordAuditLog } from "@/server/services/audit";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const db = await getDb();

  const [customer] = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      companyName: users.companyName,
      status: users.status,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!customer) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  const [customerAppointments, notes, inquiries] = await Promise.all([
    listAppointmentsDetailed({ customerId: id }),
    db
      .select({
        id: customerNotes.id,
        note: customerNotes.note,
        createdAt: customerNotes.createdAt,
        authorId: customerNotes.authorId,
      })
      .from(customerNotes)
      .where(eq(customerNotes.customerId, id))
      .orderBy(desc(customerNotes.createdAt)),
    db
      .select()
      .from(contactInquiries)
      .where(eq(contactInquiries.customerId, id))
      .orderBy(desc(contactInquiries.createdAt)),
  ]);

  return NextResponse.json({
    customer,
    appointments: customerAppointments,
    notes,
    inquiries,
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = customerUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    const [updated] = await db
      .update(users)
      .set({
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        companyName: parsed.data.companyName || null,
        status: parsed.data.status,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        companyName: users.companyName,
        status: users.status,
      });

    if (!updated) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: user.id,
      action: "customer.updated",
      entityType: "user",
      entityId: id,
    });

    return NextResponse.json({ customer: updated });
  } catch (err) {
    console.error("[UPDATE CUSTOMER ERROR]", err);
    return NextResponse.json({ error: "Failed to update customer." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === user.id) {
    return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
  }

  const db = await getDb();
  await db.delete(users).where(eq(users.id, id));
  await recordAuditLog({
    actorId: user.id,
    action: "customer.deleted",
    entityType: "user",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
