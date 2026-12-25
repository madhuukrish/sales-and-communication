import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { requireUser } from "@/server/auth/session";

export const dynamic = "force-dynamic";

const PORTAL_NAV: DashboardNavItem[] = [
  { href: "/portal", label: "Overview", icon: "dashboard" },
  { href: "/portal/appointments/new", label: "Book Appointment", icon: "calendarPlus" },
  { href: "/portal/appointments", label: "My Appointments", icon: "calendar" },
  { href: "/portal/profile", label: "My Profile", icon: "user" },
];

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <DashboardShell
      title="Customer Portal"
      roleLabel={user.role === "admin" ? "Admin (Customer View)" : "Client Account"}
      userName={user.fullName}
      userEmail={user.email}
      navItems={PORTAL_NAV}
    >
      {children}
    </DashboardShell>
  );
}
