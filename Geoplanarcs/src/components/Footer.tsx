import Link from "next/link";
import { MapPin, Phone, Mail, ArrowUpRight, Compass } from "lucide-react";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/plans-3d", label: "2D Plans & 3D Studio" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const offerings = [
  "Architectural Design & Drafting",
  "2D & 3D BIM Modeling",
  "Land Sales & Advisory",
  "Legal Consultancy",
  "Land Surveying & GIS",
];

export default function Footer() {
  return (
    <footer className="bg-[#0e1310] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Summary */}
          <div className="space-y-5">
            <Link href="/" className="inline-block">
              <img
                src="/logo4.svg"
                alt="Geoplanarcs"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-white/70">
              Architecture, precision land surveying, and real estate
              development based in Hohoe, Ghana—trusted by local and diaspora
              clients from concept to handover.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono-cad text-[#6ee77a]">
              <Compass className="w-3.5 h-3.5" />
              <span>6°57&apos;N 0°28&apos;E · HOHOE, GHANA</span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-mono-cad uppercase tracking-widest text-[#6ee77a] mb-5">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors group"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#6ee77a]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-xs font-mono-cad uppercase tracking-widest text-[#6ee77a] mb-5">
              Core Capabilities
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              {offerings.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2db32d]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-mono-cad uppercase tracking-widest text-[#6ee77a] mb-5">
              Get In Touch
            </h3>
            <div className="space-y-4 text-sm text-white/80">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#6ee77a] shrink-0 mt-0.5" />
                <span>Hohoe, Volta Region, Ghana</span>
              </div>
              <a
                href="tel:+233244025454"
                className="flex items-center gap-3 hover:text-[#6ee77a] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#6ee77a] shrink-0" />
                <span>+233 24 4025 454</span>
              </a>
              <a
                href="mailto:geoplanarcs@gmail.org"
                className="flex items-center gap-3 hover:text-[#6ee77a] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#6ee77a] shrink-0" />
                <span>geoplanarcs@gmail.org</span>
              </a>
            </div>
            <div className="flex items-center gap-3 mt-6">
              <a
                href="#instagram"
                aria-label="Geoplanarcs Instagram"
                className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-[#2db32d] transition-colors"
              >
                <img src="/insta.svg" alt="Instagram" className="w-5 h-5" />
              </a>
              <a
                href="#facebook"
                aria-label="Geoplanarcs Facebook"
                className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-[#2db32d] transition-colors"
              >
                <img src="/fb.svg" alt="Facebook" className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Geoplanarcs. All rights reserved.</p>
          <p className="font-mono-cad">
            ARCHITECTURE · SURVEYING · REAL ESTATE DEVELOPMENT
          </p>
        </div>
      </div>
    </footer>
  );
}

