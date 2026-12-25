import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { customerUpsertSchema, getFirstZodError } from "@/lib/schemas";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { appointments, users } from "@/server/db/schema";
import { recordAuditLog } from "@/server/services/audit";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("q")?.trim() || "";
  const status = searchParams.get("status") || "all";

  const db = await getDb();
  const conditions = [eq(users.role, "customer")];
  if (status !== "all") {
    conditions.push(eq(users.status, status));
  }
  if (search) {
    const pattern = `%${search}%`;
    const searchCond = or(
      ilike(users.fullName, pattern),
      ilike(users.email, pattern),
      ilike(users.companyName, pattern)
    );
    if (searchCond) conditions.push(searchCond);
  }

  const customers = await db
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
    .where(and(...conditions))
    .orderBy(desc(users.createdAt));

  const allAppts = await db
    .select({ customerId: appointments.customerId })
    .from(appointments);

  const countMap = new Map<string, number>();
  for (const a of allAppts) {
    countMap.set(a.customerId, (countMap.get(a.customerId) ?? 0) + 1);
  }

  return NextResponse.json({
    customers: customers.map((c) => ({
      ...c,
      appointmentCount: countMap.get(c.id) ?? 0,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = customerUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    const email = parsed.data.email.toLowerCase();

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 409 }
      );
    }

    const rawPassword =
      parsed.data.password && parsed.data.password.length >= 8
        ? parsed.data.password
        : crypto.randomBytes(12).toString("base64url");
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const [created] = await db
      .insert(users)
      .values({
        fullName: parsed.data.fullName,
        email,
        phone: parsed.data.phone || null,
        companyName: parsed.data.companyName || null,
        status: parsed.data.status,
        role: "customer",
        passwordHash,
      })
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        companyName: users.companyName,
        status: users.status,
        createdAt: users.createdAt,
      });

    await recordAuditLog({
      actorId: user.id,
      action: "customer.created",
      entityType: "user",
      entityId: created.id,
      metadata: { email: created.email },
    });

    return NextResponse.json({ customer: created }, { status: 201 });
  } catch (err) {
    console.error("[ADMIN CREATE CUSTOMER ERROR]", err);
    return NextResponse.json({ error: "Failed to create customer." }, { status: 500 });
  }
}
