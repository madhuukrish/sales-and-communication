import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { toCsvCell } from "@/lib/utils";
import { getCurrentUser } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { users } from "@/server/db/schema";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = await getDb();
  const rows = await db
    .select({
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      companyName: users.companyName,
      status: users.status,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.role, "customer"))
    .orderBy(desc(users.createdAt));

  const header = ["Full Name", "Email", "Phone", "Company", "Status", "Created At"]
    .map(toCsvCell)
    .join(",");

  const lines = rows.map((r) =>
    [
      r.fullName,
      r.email,
      r.phone ?? "",
      r.companyName ?? "",
      r.status,
      r.createdAt.toISOString(),
    ]
      .map(toCsvCell)
      .join(",")
  );

  const csv = [header, ...lines].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sales-and-communication-customers.csv"',
    },
  });
}
