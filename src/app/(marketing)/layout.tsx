import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { getCurrentUser } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#0b1326] text-[#dae2fd]">
      <Navbar
        user={user ? { fullName: user.fullName, role: user.role } : null}
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
