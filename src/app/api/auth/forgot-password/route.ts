import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { forgotPasswordSchema, getFirstZodError } from "@/lib/schemas";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { hashToken } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { passwordResetTokens, users } from "@/server/db/schema";
import { sendEmail } from "@/server/services/email";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`forgot:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please try later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    const email = parsed.data.email.toLowerCase();
    const [user] = await db
      .select({ id: users.id, email: users.email, fullName: users.fullName })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    let devResetUrl: string | undefined;

    if (user) {
      const rawToken = crypto.randomBytes(24).toString("base64url");
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await db.insert(passwordResetTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt,
      });

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

      await sendEmail({
        to: user.email,
        subject: "Reset your Sales and Communication password",
        text: `Hello ${user.fullName},\n\nUse the link below to reset your password (valid for 1 hour):\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      });

      if (!process.env.RESEND_API_KEY && process.env.NODE_ENV !== "production") {
        devResetUrl = `/reset-password?token=${rawToken}`;
      }
    }

    return NextResponse.json({
      message:
        "If an account exists with that email, a password reset link has been generated.",
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (err) {
    console.error("[FORGOT PASSWORD ERROR]", err);
    return NextResponse.json({ error: "Request failed." }, { status: 500 });
  }
}
