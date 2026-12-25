import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { requireAdmin } from "@/server/auth/session";

export const dynamic = "force-dynamic";

const ADMIN_NAV: DashboardNavItem[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/customers", label: "Customers", icon: "users" },
  { href: "/admin/appointments", label: "Appointments", icon: "calendar" },
  { href: "/admin/services", label: "Services", icon: "briefcase" },
  { href: "/admin/availability", label: "Availability", icon: "clock" },
  { href: "/admin/inquiries", label: "Inquiries", icon: "inbox" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <DashboardShell
      title="Admin Management Portal"
      roleLabel="Administrator"
      userName={admin.fullName}
      userEmail={admin.email}
      navItems={ADMIN_NAV}
    >
      {children}
    </DashboardShell>
  );
}
