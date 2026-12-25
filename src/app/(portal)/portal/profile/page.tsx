import { ProfileForms } from "@/components/portal/profile-forms";
import { requireUser } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function PortalProfilePage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          My Profile
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Keep your contact information and password up to date.
        </p>
      </div>
      <ProfileForms
        initialProfile={{
          fullName: user.fullName,
          email: user.email,
          phone: user.phone ?? "",
          companyName: user.companyName ?? "",
        }}
      />
    </div>
  );
}
