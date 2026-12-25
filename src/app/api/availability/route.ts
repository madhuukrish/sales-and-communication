import { NextResponse } from "next/server";
import { getAvailableSlotsForServiceDate } from "@/server/services/availability";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const serviceId = searchParams.get("serviceId");
  const dateStr = searchParams.get("date");

  if (!serviceId || !dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return NextResponse.json(
      { error: "Please provide a valid serviceId and date (YYYY-MM-DD)." },
      { status: 400 }
    );
  }

  try {
    const result = await getAvailableSlotsForServiceDate({ serviceId, dateStr });
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load availability.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
