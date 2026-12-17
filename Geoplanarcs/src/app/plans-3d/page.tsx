"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Box,
  Columns2,
  FileSpreadsheet,
  MapPin,
  Ruler,
  ArrowUpRight,
  CheckCircle2,
  X,
  Download,
  FileImage,
  ShieldCheck,
} from "lucide-react";
import { ARCHITECTURAL_PROJECTS } from "@/data/projects";
import Plan2DViewer from "@/components/showcase/Plan2DViewer";
import type { ClientShowcase, SessionUser } from "@/lib/types";

const Model3DViewer = dynamic(
  () => import("@/components/showcase/Model3DViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="h-full min-h-[420px] rounded-2xl bg-[#0e1310] border border-white/10 flex flex-col items-center justify-center text-white/70 gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#2db32d] border-t-transparent animate-spin" />
        <p className="text-xs font-mono-cad uppercase tracking-widest">
          Initializing Three.js 3D Engine...
        </p>
      </div>
    ),
  }
);

type ViewLayout = "split" | "2d" | "3d";

export default function Plans3DShowcasePage() {
  const [activeProjectId, setActiveProjectId] = useState(
    ARCHITECTURAL_PROJECTS[0].id
  );
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [layout, setLayout] = useState<ViewLayout>("split");
  const [authData, setAuthData] = useState<{
    user: SessionUser | null;
    showcases: Array<Omit<ClientShowcase, "accessPasscodeHash">>;
  }>({ user: null, showcases: [] });

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null, showcases: [] }))
      .then(
        (data: {
          user: SessionUser | null;
          showcases: Array<Omit<ClientShowcase, "accessPasscodeHash">>;
        }) => {
          if (active) setAuthData(data);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const project = useMemo(
    () =>
      ARCHITECTURAL_PROJECTS.find((p) => p.id === activeProjectId) ??
      ARCHITECTURAL_PROJECTS[0],
    [activeProjectId]
  );

  const selectedRoom = useMemo(
    () => project.rooms.find((r) => r.id === selectedRoomId) ?? null,
    [project, selectedRoomId]
  );

  const handleSelectProject = (id: string) => {
    setActiveProjectId(id);
    setSelectedRoomId(null);
  };

  return (
    <div className="pt-24 pb-20 bg-[#f7f6f2] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-6">
        {/* Authenticated Client/Admin Quick Jump Banner */}
        {authData.user && (
          <div className="bg-[#0e1310] text-white rounded-2xl px-5 py-4 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#6ee77a] shrink-0" />
              <div className="text-sm">
                <span className="font-semibold">
                  Signed in as {authData.user.name}
                </span>
                {authData.showcases.length > 0 && (
                  <span className="text-white/70 ml-2">
                    — {authData.showcases.length} custom client showcase(s)
                    available
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {authData.showcases.slice(0, 2).map((sc) => (
                <Link
                  key={sc.id}
                  href={`/showcase/${sc.slug}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2db32d] text-[#08120a] text-xs font-semibold hover:bg-[#249a24] transition-colors"
                >
                  {sc.referenceCode}: {sc.title}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              ))}
              <Link
                href={authData.user.role === "admin" ? "/admin" : "/portal"}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold"
              >
                {authData.user.role === "admin" ? "Admin Studio" : "Client Portal"}
              </Link>
            </div>
          </div>
        )}

        {/* Studio Header & Project Selector */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#dfe4dc] shadow-xs space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7f3eb] text-[#175e34] text-xs font-mono-cad uppercase tracking-widest">
                <Box className="w-3.5 h-3.5" />
                2D Architectural Plans &amp; Three.js 3D Studio
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111814] tracking-tight">
                {project.title}
              </h1>
              <p className="text-sm sm:text-base text-[#4b5750] leading-relaxed">
                {project.summary}
              </p>
            </div>

            {/* Layout Switcher */}
            <div className="flex items-center gap-1.5 bg-[#f0f2ed] p-1.5 rounded-2xl border border-[#dfe4dc] self-start lg:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setLayout("split")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  layout === "split"
                    ? "bg-[#111814] text-white shadow-xs"
                    : "text-[#4b5750] hover:text-[#111814]"
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                Split 2D + 3D
              </button>
              <button
                type="button"
                onClick={() => setLayout("2d")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  layout === "2d"
                    ? "bg-[#111814] text-white shadow-xs"
                    : "text-[#4b5750] hover:text-[#111814]"
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                2D Plans
              </button>
              <button
                type="button"
                onClick={() => setLayout("3d")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  layout === "3d"
                    ? "bg-[#111814] text-white shadow-xs"
                    : "text-[#4b5750] hover:text-[#111814]"
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                3D Model
              </button>
            </div>
          </div>

          {/* Project Tabs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#ecefe9]">
            {ARCHITECTURAL_PROJECTS.map((item) => {
              const active = item.id === project.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectProject(item.id)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? "bg-[#0e1310] text-white border-[#0e1310] shadow-md"
                      : "bg-[#f7f6f2] text-[#111814] border-[#e2e5df] hover:border-[#1f7a44]/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] font-mono-cad uppercase tracking-wider ${
                        active ? "text-[#6ee77a]" : "text-[#1f7a44]"
                      }`}
                    >
                      {item.code} · {item.category}
                    </span>
                    <span
                      className={`text-[11px] font-mono-cad ${
                        active ? "text-white/60" : "text-[#4b5750]"
                      }`}
                    >
                      {item.specs.totalArea}
                    </span>
                  </div>
                  <p className="font-display font-bold text-base">
                    {item.title}
                  </p>
                  <p
                    className={`text-xs mt-0.5 flex items-center gap-1 ${
                      active ? "text-white/70" : "text-[#4b5750]"
                    }`}
                  >
                    <MapPin className="w-3 h-3 shrink-0" />
                    {item.location}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Synchronized 2D & 3D Studio Canvas */}
        <div
          className={`grid gap-6 ${
            layout === "split" ? "grid-cols-1 xl:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {(layout === "split" || layout === "2d") && (
            <div className="min-h-[520px] xl:h-[600px]">
              <Plan2DViewer
                project={project}
                selectedRoomId={selectedRoomId}
                onSelectRoom={setSelectedRoomId}
              />
            </div>
          )}

          {(layout === "split" || layout === "3d") && (
            <div className="min-h-[520px] xl:h-[600px]">
              <Model3DViewer
                project={project}
                selectedRoomId={selectedRoomId}
                onSelectRoom={setSelectedRoomId}
              />
            </div>
          )}
        </div>

        {/* Synchronized Room Inspector & Architectural Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Selected Room Detail + Project Specs */}
          <div className="lg:col-span-5 space-y-6">
            {selectedRoom ? (
              <div className="bg-[#0e1310] text-white rounded-3xl p-6 sm:p-7 border border-[#2db32d]/40 space-y-4 shadow-md">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-mono-cad uppercase tracking-widest text-[#6ee77a]">
                      Active Space · {selectedRoom.zoneType}
                    </span>
                    <h2 className="font-display text-2xl font-bold mt-1">
                      {selectedRoom.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    aria-label="Clear room selection"
                    onClick={() => setSelectedRoomId(null)}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-white/75 leading-relaxed">
                  {selectedRoom.description}
                </p>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <p className="text-[10px] font-mono-cad text-white/55 uppercase">
                      Floor Area
                    </p>
                    <p className="text-base font-bold text-[#6ee77a] mt-0.5">
                      {selectedRoom.areaSqm} m²
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <p className="text-[10px] font-mono-cad text-white/55 uppercase">
                      Dimensions
                    </p>
                    <p className="text-sm font-semibold mt-0.5">
                      {selectedRoom.dimensions}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <p className="text-[10px] font-mono-cad text-white/55 uppercase">
                      Finish
                    </p>
                    <p className="text-sm font-semibold capitalize mt-0.5">
                      {selectedRoom.floorMaterial}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#dfe4dc] space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
                  <Ruler className="w-4 h-4" />
                  Interactive Space Sync
                </div>
                <h2 className="font-display text-xl font-bold text-[#111814]">
                  Click Any Zone in 2D or 3D
                </h2>
                <p className="text-sm text-[#4b5750] leading-relaxed">
                  Selecting a room on the 2D CAD floor plan, inside the Three.js
                  3D viewport, or in the room schedule highlights it across both
                  views and displays exact dimensions.
                </p>
              </div>
            )}

            {/* Project Specifications */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#dfe4dc] space-y-5">
              <h3 className="font-display text-lg font-bold text-[#111814]">
                Project Specifications
              </h3>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                {[
                  { label: "Plot Size", value: project.specs.plotSize },
                  { label: "Total Built Area", value: project.specs.totalArea },
                  { label: "Building Footprint", value: project.specs.footprint },
                  { label: "Levels", value: project.specs.levels },
                  { label: "Configuration", value: project.specs.bedrooms },
                  { label: "Bathrooms", value: project.specs.bathrooms },
                  { label: "CAD Scale", value: project.specs.scale },
                  {
                    label: "Est. Build Time",
                    value: project.specs.estimatedTimeline,
                  },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="p-3 rounded-xl bg-[#f7f6f2] border border-[#eaede7]"
                  >
                    <dt className="text-[11px] font-mono-cad uppercase text-[#4b5750]">
                      {spec.label}
                    </dt>
                    <dd className="font-semibold text-[#111814] mt-0.5">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-full bg-[#1f7a44] hover:bg-[#175e34] text-white font-semibold text-sm transition-colors"
              >
                Request Custom Plans &amp; Quote
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Downloadable Architectural Plates */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#dfe4dc] space-y-4">
              <div>
                <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
                  Download Plans
                </p>
                <h3 className="font-display text-lg font-bold text-[#111814] mt-0.5">
                  2D Drawing Sheets ({project.planPlates.length})
                </h3>
              </div>
              <div className="space-y-2.5">
                {project.planPlates.map((plate, i) => (
                  <div
                    key={plate.src + i}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f7f6f2] border border-[#eaede7]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileImage className="w-4 h-4 text-[#1f7a44] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#111814] truncate">
                          {plate.title}
                        </p>
                        <p className="text-[11px] text-[#4b5750] truncate">
                          {plate.type}
                        </p>
                      </div>
                    </div>
                    <a
                      href={plate.src}
                      download={`${project.code.toLowerCase()}-plan-${i + 1}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#d5dad2] hover:border-[#1f7a44] text-xs font-semibold text-[#111814] shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 text-[#1f7a44]" />
                      Save
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Room & Zone Schedule */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-[#dfe4dc] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
                  Spatial Schedule
                </p>
                <h3 className="font-display text-xl font-bold text-[#111814] mt-0.5">
                  Rooms &amp; Outdoor Zones ({project.rooms.length})
                </h3>
              </div>
              {selectedRoomId && (
                <button
                  type="button"
                  onClick={() => setSelectedRoomId(null)}
                  className="text-xs font-semibold text-[#1f7a44] hover:underline cursor-pointer"
                >
                  Show all zones
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.rooms.map((room) => {
                const active = selectedRoomId === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() =>
                      setSelectedRoomId(active ? null : room.id)
                    }
                    className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      active
                        ? "bg-[#e7f3eb] border-[#1f7a44] shadow-xs"
                        : "bg-[#f7f6f2]/70 border-[#e2e5df] hover:border-[#1f7a44]/40 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono-cad uppercase tracking-wider text-[#1f7a44]">
                          {room.zoneType}
                        </span>
                        <h4 className="font-display font-bold text-base text-[#111814]">
                          {room.name}
                        </h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-[#dfe4dc] text-xs font-mono-cad font-semibold text-[#111814]">
                        {room.areaSqm} m²
                      </span>
                    </div>

                    <p className="text-xs text-[#4b5750] line-clamp-2">
                      {room.description}
                    </p>

                    <div className="flex items-center justify-between pt-1 text-[11px] font-mono-cad text-[#4b5750]">
                      <span>{room.dimensions}</span>
                      {active && (
                        <span className="inline-flex items-center gap-1 text-[#175e34] font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Selected
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

