"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Box, ArrowUpRight } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/plans-3d", label: "2D & 3D Showcase", highlight: true },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLightRoute =
    pathname === "/thank-you" || pathname === "/plans-3d";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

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
        <div className="hidden md:flex items-center gap-1 lg:gap-2">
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

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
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
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`md:hidden p-2.5 rounded-xl border transition-colors ${
            solidHeader
              ? "bg-white border-[#e2e5df] text-[#111814]"
              : "bg-white/15 border-white/25 text-white backdrop-blur-md"
          }`}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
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
            className="md:hidden bg-[#f7f6f2] border-b border-[#e2e5df] px-5 py-6 shadow-xl"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
