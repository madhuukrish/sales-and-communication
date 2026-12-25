import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getFirstZodError, profileUpdateSchema } from "@/lib/schemas";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { users } from "@/server/db/schema";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    const [updated] = await db
      .update(users)
      .set({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        companyName: parsed.data.companyName || null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        companyName: users.companyName,
        role: users.role,
      });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("[PROFILE UPDATE ERROR]", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
