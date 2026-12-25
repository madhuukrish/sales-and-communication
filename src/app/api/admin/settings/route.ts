import { NextResponse } from "next/server";
import { appSettingsSchema, getFirstZodError } from "@/lib/schemas";
import { getCurrentUser } from "@/server/auth/session";
import { recordAuditLog } from "@/server/services/audit";
import { getAppSettings, updateAppSettings } from "@/server/services/settings";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const settings = await getAppSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = appSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    await updateAppSettings(parsed.data);
    await recordAuditLog({
      actorId: user.id,
      action: "settings.updated",
      entityType: "settings",
      entityId: "global",
    });

    return NextResponse.json({ settings: parsed.data });
  } catch (err) {
    console.error("[SETTINGS UPDATE ERROR]", err);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
