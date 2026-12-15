"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Box, Compass, Layers, MapPin } from "lucide-react";

const metrics = [
  { label: "Location", value: "Hohoe, Ghana" },
  { label: "Core Focus", value: "Architecture & Land" },
  { label: "CAD & BIM", value: "2D Plans + 3D WebGL" },
  { label: "Clientele", value: "Local & Diaspora" },
];

export default function HomeHero() {
  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#0e1310] text-white pt-24 pb-16">
      {/* Background image with refined architectural gradient */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-[1.02]"
        style={{
          backgroundImage:
            "linear-gradient(105deg, rgba(10, 15, 12, 0.90) 0%, rgba(14, 19, 16, 0.72) 52%, rgba(14, 19, 16, 0.45) 100%), url(/bg7.jpg)",
        }}
      />
      <div className="absolute inset-0 blueprint-grid-dark opacity-45 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 w-full">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-mono-cad uppercase tracking-wider text-[#6ee77a] mb-6"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Hohoe · Volta Region · Architecture & Real Estate</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="font-display text-4xl sm:text-5xl lg:text-[4.25rem] font-bold tracking-tight leading-[1.06] text-white"
          >
            Designing Built Environments with{" "}
            <span className="text-[#6ee77a]">Precision</span> &amp; Purpose.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-6 text-base sm:text-xl text-white/80 leading-relaxed max-w-2xl"
          >
            Geoplanarcs is your reliable partner in architectural design, land
            surveying, legal consultancy, and real estate development—built for
            clients in Ghana and across the global diaspora.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/plans-3d"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#2db32d] hover:bg-[#249a24] text-[#08120a] font-semibold text-sm sm:text-base transition-all shadow-lg shadow-[#2db32d]/20"
            >
              <Box className="w-4 h-4" />
              Explore 2D Plans &amp; 3D Studio
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-medium text-sm sm:text-base transition-all"
            >
              <Layers className="w-4 h-4 text-[#6ee77a]" />
              Our Services
            </Link>
          </motion.div>
        </div>

        {/* Architectural Metric Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.34 }}
          className="mt-14 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {metrics.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-[11px] font-mono-cad uppercase tracking-widest text-white/55 flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[#6ee77a]" />
                {item.label}
              </p>
              <p className="text-sm sm:text-base font-semibold text-white">
                {item.value}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

