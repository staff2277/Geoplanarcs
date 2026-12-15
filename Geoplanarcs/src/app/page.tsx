import Link from "next/link";
import HomeHero from "@/components/HomeHero";
import HomeShowcaseTeaser from "@/components/HomeShowcaseTeaser";
import { ArrowUpRight, CheckCircle2, ShieldCheck, Compass } from "lucide-react";

const coreServices = [
  {
    icon: "/planing.svg",
    title: "Planning & Design",
    description:
      "We take charge of every aspect of the project, providing efficient management to ensure timely delivery, cost-effectiveness, and seamless coordination between all stakeholders.",
  },
  {
    icon: "/sale.svg",
    title: "Land Sales",
    description:
      "We facilitate the acquisition of prime land for your projects, offering valuable insights and guidance to secure the ideal locations for your developments.",
  },
  {
    icon: "/consult.svg",
    title: "Legal Consultancy",
    description:
      "Navigating complex legal requirements is simplified with our consultancy services, ensuring compliance and mitigating risks throughout the project lifecycle.",
  },
];

const diasporaHighlights = [
  "Verified title deeds, boundary surveys, and regulatory permits",
  "Interactive 2D CAD plans & 3D Three.js walkthroughs before construction",
  "Transparent milestone reporting for overseas property owners",
  "End-to-end execution from topographic survey to handover",
];

export default function HomePage() {
  return (
    <div>
      <HomeHero />

      {/* Core Services Grid */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44] mb-2">
              01 · Core Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111814]">
              Integrated Architecture &amp; Land Solutions
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f7a44] hover:text-[#14532d] transition-colors"
          >
            View all services
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {coreServices.map((service) => (
            <div
              key={service.title}
              className="group bg-white rounded-2xl p-8 border border-[#e2e5df] hover:border-[#1f7a44]/40 hover:shadow-lg transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#e7f3eb] flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                <img
                  src={service.icon}
                  alt={service.title}
                  className="w-8 h-8 object-contain"
                />
              </div>
              <h3 className="font-display text-xl font-bold text-[#111814] mb-3">
                {service.title}
              </h3>
              <p className="text-[#4b5750] text-sm sm:text-base leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Leading Brand Split Section */}
      <section className="py-20 bg-[#e7f3eb]/65 border-y border-[#d6e7dc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
              02 · Leading Brand in Hohoe
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111814] leading-tight">
              Trusted by Local Builders &amp; Overseas Diaspora Investors
            </h2>
            <p className="text-[#3f4b44] text-base sm:text-lg leading-relaxed">
              Geoplanarcs is a leading architecture and real estate development
              firm based in Hohoe, Ghana. We specialize in offering
              comprehensive services for overseas clients, including planning,
              drawings, land sales, legal consultancy, and construction.
            </p>
            <ul className="space-y-3 pt-2">
              {diasporaHighlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm sm:text-base text-[#111814]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#1f7a44] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#111814] text-white text-sm font-semibold hover:bg-[#1f7a44] transition-colors"
              >
                About Our Practice
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-[#cdd8d0] text-[#111814] text-sm font-semibold hover:border-[#1f7a44] transition-colors"
              >
                Book a Consultation
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#d6e7dc]">
              <img
                src="/bg3.jpg"
                alt="Geoplanarcs modern architectural visualization"
                className="w-full h-[380px] sm:h-[440px] object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-[#0e1310]/85 backdrop-blur-md text-white rounded-2xl p-4 flex items-center justify-between border border-white/10">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#6ee77a]" />
                  <div>
                    <p className="text-sm font-semibold">
                      Full-Cycle Project Stewardship
                    </p>
                    <p className="text-xs text-white/65">
                      Surveying · CAD Drafting · Permits · Construction
                    </p>
                  </div>
                </div>
                <Compass className="w-5 h-5 text-[#6ee77a] hidden sm:block" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 2D & 3D Showcase Teaser */}
      <HomeShowcaseTeaser />

      {/* Architectural Portfolio Grid */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="col-span-2 bg-white rounded-2xl p-4 border border-[#e2e5df] shadow-xs">
              <img
                src="/plan1.png"
                alt="2D Technical Axonometric Blueprint"
                className="w-full h-56 object-contain"
              />
            </div>
            <div className="bg-white rounded-2xl p-3 border border-[#e2e5df] shadow-xs">
              <img
                src="/plan6.png"
                alt="Poolside Villa Cutaway"
                className="w-full h-44 object-contain"
              />
            </div>
            <div className="bg-white rounded-2xl p-3 border border-[#e2e5df] shadow-xs">
              <img
                src="/plan3.png"
                alt="Executive Residence Plan"
                className="w-full h-44 object-contain"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
              04 · Clarity Before Construction
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111814] leading-tight">
              Your Reliable Partner in Architecture &amp; Real Estate
              Development
            </h2>
            <p className="text-[#4b5750] text-base sm:text-lg leading-relaxed">
              Every Geoplanarcs commission pairs technical precision—foundation
              plans, structural sections, and boundary surveys—with clear visual
              3D models so you can inspect spaces, daylighting, and finishes with
              total confidence.
            </p>
            <div className="pt-2">
              <Link
                href="/plans-3d"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#1f7a44] hover:bg-[#175e34] text-white font-semibold text-sm sm:text-base transition-all shadow-sm"
              >
                Open Interactive 2D &amp; 3D Viewer
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

