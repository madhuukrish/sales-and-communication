import { SettingsManager } from "@/components/admin/settings-manager";
import { getAppSettings } from "@/server/services/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getAppSettings();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Update business contact details and booking workflow policies.
        </p>
      </div>
      <SettingsManager initialSettings={settings} />
    </div>
  );
}
