import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { contactInquirySchema, getFirstZodError } from "@/lib/schemas";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { getDb } from "@/server/db";
import { contactInquiries, users } from "@/server/db/schema";
import { sendEmail } from "@/server/services/email";
import { getAppSettings } from "@/server/services/settings";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`contact:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages submitted. Please try again in a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = await getDb();
    const email = parsed.data.email.toLowerCase();
    const [existingCustomer] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const [created] = await db
      .insert(contactInquiries)
      .values({
        name: parsed.data.name,
        email,
        phone: parsed.data.phone || null,
        company: parsed.data.company || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: "new",
        customerId: existingCustomer?.id ?? null,
      })
      .returning();

    const settings = await getAppSettings();
    await sendEmail({
      to: settings.businessEmail,
      subject: `New Inquiry: ${parsed.data.subject}`,
      text: `From: ${parsed.data.name} (${email})\nCompany: ${parsed.data.company || "N/A"}\nPhone: ${parsed.data.phone || "N/A"}\n\n${parsed.data.message}`,
    });

    return NextResponse.json(
      { id: created.id, message: "Thank you! Your message has been received." },
      { status: 201 }
    );
  } catch (err) {
    console.error("[CONTACT ERROR]", err);
    return NextResponse.json({ error: "Failed to submit your message." }, { status: 500 });
  }
}
