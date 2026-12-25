import { NextResponse } from "next/server";
import { customerNoteSchema, getFirstZodError } from "@/lib/schemas";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { customerNotes } from "@/server/db/schema";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = customerNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
  }

  const db = await getDb();
  const [created] = await db
    .insert(customerNotes)
    .values({
      customerId: id,
      authorId: user.id,
      note: parsed.data.note,
    })
    .returning();

  return NextResponse.json({ note: created }, { status: 201 });
}
