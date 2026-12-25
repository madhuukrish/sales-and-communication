import bcrypt from "bcryptjs";
import { and, eq, gt, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getFirstZodError, resetPasswordSchema } from "@/lib/schemas";
import { hashToken } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { passwordResetTokens, sessions, users } from "@/server/db/schema";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    const tokenHash = hashToken(parsed.data.token);

    const [record] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!record) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, record.userId));

    await db
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(eq(passwordResetTokens.id, record.id));

    // Invalidate existing sessions after password reset
    await db.delete(sessions).where(eq(sessions.userId, record.userId));

    return NextResponse.json({ message: "Your password has been updated. Please sign in." });
  } catch (err) {
    console.error("[RESET PASSWORD ERROR]", err);
    return NextResponse.json({ error: "Unable to reset password." }, { status: 500 });
  }
}
