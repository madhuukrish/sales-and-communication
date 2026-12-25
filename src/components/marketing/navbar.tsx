"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowRight, ChevronRight, LayoutDashboard } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utils";

interface NavbarProps {
  user: {
    fullName: string;
    role: "customer" | "admin";
  } | null;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const dashboardHref = user?.role === "admin" ? "/admin" : "/portal";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-300",
          scrolled
            ? "border-b border-[#233146] bg-[#060e20]/95 shadow-lg shadow-black/25 backdrop-blur-md"
            : "border-b border-[#1c283d] bg-[#0b1326]/80 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo inverted />

          {/* Stitch Option 3: Bold bordered button-style navigation tabs */}
          <nav
            className="hidden items-center gap-2 md:flex"
            aria-label="Primary"
          >
            {siteConfig.navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative rounded-lg border px-4 py-1.5 text-sm font-medium transition-all duration-200",
                    active
                      ? "border-[#2f6b58] text-[#4edea3]"
                      : "border-[#233146] bg-[#131b2e]/50 text-slate-300 hover:border-[#3c4a42] hover:bg-[#171f33] hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-emerald-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-0 rounded-lg bg-[#10b981]/15 shadow-[0_0_16px_rgba(16,185,129,0.16)]"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Area + Always-Available Rounded 3-Line Menu Button */}
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2.5 md:flex">
              {user ? (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href={dashboardHref}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#10b981] px-4 py-2 text-sm font-semibold text-[#003824] shadow-[0_0_20px_rgba(16,185,129,0.22)] transition-colors hover:bg-[#4edea3]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    {user.role === "admin" ? "Admin Portal" : "My Portal"}
                  </Link>
                </motion.div>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-[#233146] hover:bg-[#131b2e] hover:text-white"
                  >
                    Sign In
                  </Link>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                    <Link
                      href="/register"
                      className="group inline-flex items-center gap-1.5 rounded-lg bg-[#10b981] px-4 py-2 text-sm font-semibold text-[#003824] shadow-[0_0_22px_rgba(16,185,129,0.25)] transition-colors hover:bg-[#4edea3]"
                    >
                      Get Started
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </motion.div>
                </>
              )}
            </div>

            {/* Rounded 3-Line Menu Icon → Morphs smoothly into X */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setOpen((v) => !v)}
              className={cn(
                "relative z-50 inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                open
                  ? "border-[#4edea3]/60 bg-[#10b981]/15 text-[#4edea3]"
                  : "border-[#233146] bg-[#131b2e] text-slate-200 hover:border-[#3c4a42] hover:text-[#4edea3]"
              )}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
            >
              <div className="flex h-3.5 w-4 flex-col items-center justify-between">
                <motion.span
                  animate={open ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  className="block h-0.5 w-full origin-center rounded-full bg-current"
                />
                <motion.span
                  animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                  className="block h-0.5 w-full origin-center rounded-full bg-current"
                />
                <motion.span
                  animate={open ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  className="block h-0.5 w-full origin-center rounded-full bg-current"
                />
              </div>
            </motion.button>
          </div>
        </div>

        {/* Emerald Scroll Progress Bar */}
        <motion.div
          style={{ scaleX }}
          className="h-[2px] origin-left bg-gradient-to-r from-[#059669] via-[#10b981] to-[#4edea3]"
        />
      </header>

      {/* Slide-In Dark Charcoal & Emerald Right Drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50">
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-[#040812]/70 backdrop-blur-sm"
            />

            <motion.aside
              key="drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              className="fixed right-0 top-0 flex h-full w-80 max-w-[86vw] flex-col border-l border-[#233146] bg-[#0b1326] shadow-2xl"
              aria-label="Quick navigation drawer"
            >
              <div className="flex h-16 items-center justify-between border-b border-[#1f2c42] px-5">
                <span className="font-heading text-xs font-bold uppercase tracking-widest text-[#4edea3]">
                  Navigation Menu
                </span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#233146] bg-[#131b2e] text-slate-300 hover:border-[#4edea3]/50 hover:text-[#4edea3]"
                >
                  <div className="relative h-3.5 w-3.5">
                    <span className="absolute left-0 top-1/2 block h-0.5 w-full -translate-y-1/2 rotate-45 rounded-full bg-current" />
                    <span className="absolute left-0 top-1/2 block h-0.5 w-full -translate-y-1/2 -rotate-45 rounded-full bg-current" />
                  </div>
                </motion.button>
              </div>

              <nav className="flex-1 overflow-y-auto px-4 py-5">
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                  Pages
                </p>
                <ul className="space-y-1.5">
                  {siteConfig.navLinks.map((link, idx) => {
                    const active =
                      link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href);

                    return (
                      <motion.li
                        key={link.href}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 16 }}
                        transition={{
                          duration: 0.28,
                          delay: 0.05 + idx * 0.05,
                          ease: EASE_OUT,
                        }}
                      >
                        <Link
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "group flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-all",
                            active
                              ? "border-[#2f6b58] bg-[#10b981]/15 text-[#4edea3]"
                              : "border-[#1d283b] bg-[#131b2e]/70 text-slate-200 hover:border-[#3c4a42] hover:bg-[#171f33] hover:text-white"
                          )}
                        >
                          <span>{link.label}</span>
                          <ChevronRight
                            className={cn(
                              "h-4 w-4 transition-transform group-hover:translate-x-1",
                              active ? "text-[#4edea3]" : "text-slate-500"
                            )}
                          />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>

                <p className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                  Quick Actions
                </p>
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.26, ease: EASE_OUT }}
                  className="space-y-1.5"
                >
                  <Link
                    href="/portal/appointments/new"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-[#1d283b] bg-[#131b2e]/50 px-4 py-2.5 text-sm text-slate-300 hover:border-[#3c4a42] hover:text-white"
                  >
                    <span>Book Appointment</span>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </Link>
                  <Link
                    href="/privacy"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-[#1d283b] bg-[#131b2e]/50 px-4 py-2.5 text-sm text-slate-300 hover:border-[#3c4a42] hover:text-white"
                  >
                    <span>Privacy &amp; Terms</span>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </Link>
                </motion.div>
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.28, ease: EASE_OUT }}
                className="space-y-2.5 border-t border-[#1f2c42] bg-[#060e20] p-5"
              >
                {user ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10b981] px-4 py-3 text-sm font-semibold text-[#003824] transition-colors hover:bg-[#4edea3]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    {user.role === "admin" ? "Admin Portal" : "My Portal"}
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="flex w-full items-center justify-center rounded-xl border border-[#233146] bg-[#131b2e] px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-[#3c4a42] hover:text-white"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10b981] px-4 py-3 text-sm font-semibold text-[#003824] transition-colors hover:bg-[#4edea3]"
                    >
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </>
                )}
              </motion.div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
