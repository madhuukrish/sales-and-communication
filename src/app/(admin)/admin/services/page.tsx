import { ServicesManager } from "@/components/admin/services-manager";
import { listAllServices } from "@/server/services/services";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const services = await listAllServices();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Services Catalog
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage the services displayed on your public website and booking portal.
        </p>
      </div>
      <ServicesManager initialServices={services} />
    </div>
  );
}
