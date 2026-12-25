import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getFirstZodError, registerSchema } from "@/lib/schemas";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { createSession } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { users } from "@/server/db/schema";
import { recordAuditLog } from "@/server/services/audit";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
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
        { error: "An account with that email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    // Always force 'customer' role on public registration
    const [created] = await db
      .insert(users)
      .values({
        fullName: parsed.data.fullName,
        email,
        phone: parsed.data.phone || null,
        companyName: parsed.data.companyName || null,
        passwordHash,
        role: "customer",
        status: "active",
      })
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
      });

    await createSession(created.id);
    await recordAuditLog({
      actorId: created.id,
      action: "auth.registered",
      entityType: "user",
      entityId: created.id,
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("[REGISTER ERROR]", err);
    return NextResponse.json({ error: "Unable to create account." }, { status: 500 });
  }
}
