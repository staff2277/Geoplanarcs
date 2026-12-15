"use client";

import Link from "next/link";
import { Box, Ruler, ArrowUpRight, Sparkles } from "lucide-react";

const previewPlates = [
  {
    src: "/plan2.png",
    tag: "2D CAD FLOORPLAN",
    title: "Volta Courtyard Villa",
    meta: "286 m² · 3 Suites",
  },
  {
    src: "/plan6.png",
    tag: "3D AXONOMETRIC",
    title: "Poolside Pavilion Study",
    meta: "Cutaway Massing",
  },
  {
    src: "/plan3.png",
    tag: "EXECUTIVE HOME",
    title: "Hohoe Split-Wing Residence",
    meta: "168 m² · 2 Bedrooms",
  },
];

export default function HomeShowcaseTeaser() {
  return (
    <section className="py-20 lg:py-28 bg-[#0e1310] text-white relative overflow-hidden">
      <div className="absolute inset-0 blueprint-grid-dark opacity-55 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2db32d]/15 border border-[#2db32d]/30 text-[#6ee77a] text-xs font-mono-cad uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Architectural Showcase
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
              Inspect 2D Blueprints &amp; Orbit Live 3D Models
            </h2>
            <p className="text-white/75 text-base sm:text-lg leading-relaxed">
              Before breaking ground, walk every room in synchronized 2D CAD
              blueprints and real-time Three.js 3D models. Toggle roof cutaways,
              test solar angles, and verify spatial dimensions.
            </p>
          </div>

          <Link
            href="/plans-3d"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#2db32d] hover:bg-[#249a24] text-[#08120a] font-semibold text-sm sm:text-base transition-all shrink-0 self-start lg:self-auto"
          >
            <Box className="w-4 h-4" />
            Launch 2D &amp; 3D Studio
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {previewPlates.map((plate) => (
            <Link
              key={plate.title}
              href="/plans-3d"
              className="group rounded-2xl bg-white/[0.04] border border-white/10 hover:border-[#6ee77a]/60 overflow-hidden transition-all duration-300 flex flex-col"
            >
              <div className="relative h-64 bg-[#161e19] overflow-hidden flex items-center justify-center p-4">
                <img
                  src={plate.src}
                  alt={plate.title}
                  className="max-h-full w-auto object-contain transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-sm border border-white/10 text-[10px] font-mono-cad tracking-wider text-[#6ee77a]">
                  {plate.tag}
                </span>
              </div>
              <div className="p-5 flex items-center justify-between border-t border-white/10">
                <div>
                  <h3 className="font-display font-semibold text-lg text-white group-hover:text-[#6ee77a] transition-colors">
                    {plate.title}
                  </h3>
                  <p className="text-xs font-mono-cad text-white/55 mt-1 flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-[#6ee77a]" />
                    {plate.meta}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-full bg-white/5 group-hover:bg-[#2db32d] group-hover:text-[#08120a] flex items-center justify-center transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

