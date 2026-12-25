import { NextResponse } from "next/server";
import {
  adminCreateAppointmentSchema,
  createAppointmentSchema,
  getFirstZodError,
} from "@/lib/schemas";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { getCurrentUser } from "@/server/auth/session";
import {
  ConflictError,
  createAppointmentRecord,
  listAppointmentsDetailed,
} from "@/server/services/appointments";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "all";

  const rows =
    user.role === "admin"
      ? await listAppointmentsDetailed({ status })
      : await listAppointmentsDetailed({ customerId: user.id, status });

  return NextResponse.json({ appointments: rows });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = checkRateLimit(`book:${user.id}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many booking requests." }, { status: 429 });
  }

  try {
    const body = await req.json();

    if (user.role === "admin" && body.customerId) {
      const parsed = adminCreateAppointmentSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
      }
      const created = await createAppointmentRecord({
        customerId: parsed.data.customerId,
        serviceId: parsed.data.serviceId,
        date: parsed.data.date,
        startTime: parsed.data.startTime,
        timezone: parsed.data.timezone,
        customerNotes: parsed.data.customerNotes,
        adminNotes: parsed.data.adminNotes,
        status: parsed.data.status,
        actorId: user.id,
        bypassLeadTime: true,
      });
      return NextResponse.json({ appointment: created }, { status: 201 });
    }

    const parsed = createAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const created = await createAppointmentRecord({
      customerId: user.id,
      serviceId: parsed.data.serviceId,
      date: parsed.data.date,
      startTime: parsed.data.startTime,
      timezone: parsed.data.timezone,
      customerNotes: parsed.data.customerNotes,
      actorId: user.id,
    });

    return NextResponse.json({ appointment: created }, { status: 201 });
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    const msg = err instanceof Error ? err.message : "Failed to create appointment.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
