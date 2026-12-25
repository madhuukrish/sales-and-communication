"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Briefcase,
  Calendar,
  CalendarPlus,
  Clock,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Settings,
  User,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  dashboard: LayoutDashboard,
  calendar: Calendar,
  calendarPlus: CalendarPlus,
  users: Users,
  briefcase: Briefcase,
  clock: Clock,
  inbox: Inbox,
  settings: Settings,
  user: User,
} as const;

export type NavIconKey = keyof typeof ICON_MAP;

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: NavIconKey;
}

interface DashboardShellProps {
  title: string;
  roleLabel: string;
  userName: string;
  userEmail: string;
  navItems: DashboardNavItem[];
  children: React.ReactNode;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function DashboardShell({
  title,
  roleLabel,
  userName,
  userEmail,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function renderSidebar(animatedLinks: boolean) {
    return (
      <div className="flex h-full flex-col border-r border-[#1c283d] bg-[#060e20] text-slate-200">
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <BrandLogo inverted href="/" />
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => setSidebarOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <div className="relative h-4 w-4">
              <span className="absolute left-0 top-1/2 block h-0.5 w-full -translate-y-1/2 rotate-45 rounded-full bg-current" />
              <span className="absolute left-0 top-1/2 block h-0.5 w-full -translate-y-1/2 -rotate-45 rounded-full bg-current" />
            </div>
          </motion.button>
        </div>

        <div className="px-4 pt-5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            {roleLabel}
          </p>
          <nav className="mt-2.5 space-y-1">
            {navItems.map((item, idx) => {
              const Icon = ICON_MAP[item.icon];
              const isRoot =
                item.href === "/admin" || item.href === "/portal";
              const active = isRoot
                ? pathname === item.href
                : pathname.startsWith(item.href);

              const linkEl = (
                <Link
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "text-white"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  )}
                >
                  {active && !animatedLinks && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-[#10b981] shadow-[0_0_16px_rgba(16,185,129,0.22)]"
                    />
                  )}
                  {active && animatedLinks && (
                    <span className="absolute inset-0 rounded-lg bg-[#10b981] shadow-sm" />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-4 w-4 shrink-0",
                      active && "text-[#003824]"
                    )}
                  />
                  <span
                    className={cn(
                      "relative z-10",
                      active && "font-semibold text-[#003824]"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );

              return animatedLinks ? (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.24, delay: 0.04 + idx * 0.04, ease: EASE_OUT }}
                >
                  {linkEl}
                </motion.div>
              ) : (
                <div key={item.href}>{linkEl}</div>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-4">
          <Link
            href="/"
            className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Public Website
          </Link>
          <div className="rounded-xl bg-slate-900 p-3">
            <p className="truncate text-sm font-semibold text-white">{userName}</p>
            <p className="truncate text-xs text-slate-400">{userEmail}</p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleLogout}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-slate-50">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
          {renderSidebar(false)}
        </aside>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                key="dash-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.aside
                key="dash-drawer"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 36 }}
                className="relative z-10 w-64 max-w-[82vw] shadow-2xl"
              >
                {renderSidebar(true)}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setSidebarOpen((v) => !v)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
                aria-label="Open sidebar"
                aria-expanded={sidebarOpen}
              >
                <div className="flex h-3.5 w-4 flex-col justify-between">
                  <motion.span
                    animate={sidebarOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                    transition={{ duration: 0.24, ease: EASE_OUT }}
                    className="block h-0.5 w-full rounded-full bg-current"
                  />
                  <motion.span
                    animate={sidebarOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="block h-0.5 w-full rounded-full bg-current"
                  />
                  <motion.span
                    animate={sidebarOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                    transition={{ duration: 0.24, ease: EASE_OUT }}
                    className="block h-0.5 w-full rounded-full bg-current"
                  />
                </div>
              </motion.button>
              <h1 className="font-heading text-lg font-bold text-slate-900 sm:text-xl">
                {title}
              </h1>
            </div>
            <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:inline-flex">
              {roleLabel}
            </span>
          </header>

          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, ease: EASE_OUT }}
            className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
          >
            {children}
          </motion.main>
        </div>
      </div>
    </MotionConfig>
  );
}
