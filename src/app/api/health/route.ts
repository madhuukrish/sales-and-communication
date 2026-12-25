import { NextResponse } from "next/server";
import { getDb, getDbMode } from "@/server/db";

export async function GET() {
  try {
    await getDb();
    return NextResponse.json({
      status: "ok",
      database: getDbMode(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[HEALTH CHECK ERROR]", err);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
