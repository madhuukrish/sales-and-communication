import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getFirstZodError, passwordChangeSchema } from "@/lib/schemas";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { users } from "@/server/db/schema";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = passwordChangeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    const [row] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);

    if (!row) return NextResponse.json({ error: "User not found." }, { status: 404 });

    const valid = await bcrypt.compare(parsed.data.currentPassword, row.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await db
      .update(users)
      .set({ passwordHash: newHash, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    return NextResponse.json({ message: "Password updated successfully." });
  } catch (err) {
    console.error("[PASSWORD CHANGE ERROR]", err);
    return NextResponse.json({ error: "Unable to update password." }, { status: 500 });
  }
}
