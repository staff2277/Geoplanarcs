"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Box,
  ArrowUpRight,
  ShieldCheck,
  UserCheck,
  LogOut,
  LogIn,
} from "lucide-react";
import type { SessionUser } from "@/lib/types";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/plans-3d", label: "2D & 3D Showcase", highlight: true },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);

  const isLightRoute =
    pathname === "/thank-you" ||
    pathname === "/plans-3d" ||
    pathname === "/login" ||
    pathname === "/admin" ||
    pathname === "/portal" ||
    pathname.startsWith("/showcase/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user: SessionUser | null }) => {
        if (active) setSessionUser(data.user);
      })
      .catch(() => {
        if (active) setSessionUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setSessionUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const solidHeader = scrolled || isLightRoute;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solidHeader
          ? "bg-[#f7f6f2]/90 backdrop-blur-md border-b border-[#e2e5df] shadow-xs"
          : "bg-gradient-to-b from-black/55 to-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <img
            src={solidHeader ? "/logo.svg" : "/logo4.svg"}
            alt="Geoplanarcs Logo"
            className="h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            if (link.highlight) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    active
                      ? "bg-[#1f7a44] text-white shadow-sm"
                      : solidHeader
                        ? "bg-[#e7f3eb] text-[#175e34] hover:bg-[#1f7a44] hover:text-white"
                        : "bg-white/15 text-white backdrop-blur-md border border-white/25 hover:bg-[#2db32d] hover:border-[#2db32d]"
                  }`}
                >
                  <Box className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                  active
                    ? solidHeader
                      ? "text-[#1f7a44] bg-[#e7f3eb]/80 font-semibold"
                      : "text-[#6ee77a] bg-white/10 font-semibold"
                    : solidHeader
                      ? "text-[#111814] hover:text-[#1f7a44] hover:bg-black/5"
                      : "text-white/90 hover:text-white hover:bg-white/10"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Auth & CTA */}
        <div className="hidden lg:flex items-center gap-2.5">
          {sessionUser ? (
            <>
              <Link
                href={sessionUser.role === "admin" ? "/admin" : "/portal"}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold border transition-colors ${
                  solidHeader
                    ? "bg-white border-[#d2dcd4] text-[#111814] hover:border-[#1f7a44]"
                    : "bg-white/15 border-white/25 text-white hover:bg-white/25"
                }`}
              >
                {sessionUser.role === "admin" ? (
                  <ShieldCheck className="w-4 h-4 text-[#2db32d]" />
                ) : (
                  <UserCheck className="w-4 h-4 text-[#2db32d]" />
                )}
                {sessionUser.role === "admin"
                  ? "Admin Studio"
                  : "Client Portal"}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  solidHeader
                    ? "text-[#4b5750] hover:bg-black/5 hover:text-[#111814]"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                  solidHeader
                    ? "border-[#d2dcd4] text-[#111814] hover:border-[#1f7a44]"
                    : "border-white/25 text-white hover:bg-white/15"
                }`}
              >
                <LogIn className="w-4 h-4" />
                Sign in
              </Link>
              <Link
                href="/contact"
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  solidHeader
                    ? "bg-[#111814] text-white hover:bg-[#1f7a44]"
                    : "bg-white text-[#111814] hover:bg-[#2db32d] hover:text-white"
                }`}
              >
                Start a Project
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`lg:hidden p-2.5 rounded-xl border transition-colors ${
            solidHeader
              ? "bg-white border-[#e2e5df] text-[#111814]"
              : "bg-white/15 border-white/25 text-white backdrop-blur-md"
          }`}
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-[#f7f6f2] border-b border-[#e2e5df] px-5 py-6 shadow-xl"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                      active
                        ? "bg-[#1f7a44] text-white"
                        : link.highlight
                          ? "bg-[#e7f3eb] text-[#175e34]"
                          : "text-[#111814] hover:bg-black/5"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {link.highlight && <Box className="w-4 h-4" />}
                      {link.label}
                    </span>
                    <ArrowUpRight className="w-4 h-4 opacity-60" />
                  </Link>
                );
              })}

              <div className="pt-3 mt-2 border-t border-[#e2e5df] flex flex-col gap-2">
                {sessionUser ? (
                  <>
                    <Link
                      href={sessionUser.role === "admin" ? "/admin" : "/portal"}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#111814] text-white font-semibold"
                    >
                      <span>
                        {sessionUser.role === "admin"
                          ? "Admin Studio"
                          : "Client Portal"}
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-[#e2e5df] text-[#4b5750] font-medium"
                    >
                      <span>Sign Out</span>
                      <LogOut className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#111814] text-white font-semibold"
                  >
                    <span>Client / Admin Login</span>
                    <LogIn className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
