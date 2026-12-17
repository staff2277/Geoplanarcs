"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Box,
  Columns2,
  Download,
  FileSpreadsheet,
  FileText,
  Lock,
  MapPin,
  MessageSquareText,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { ARCHITECTURAL_PROJECTS } from "@/data/projects";
import Plan2DViewer, {
  type DownloadablePlanPlate,
} from "@/components/showcase/Plan2DViewer";
import type { ClientShowcase } from "@/lib/types";

const Model3DViewer = dynamic(
  () => import("@/components/showcase/Model3DViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="h-full min-h-[420px] rounded-2xl bg-[#0e1310] border border-white/10 flex flex-col items-center justify-center text-white/70 gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#2db32d] border-t-transparent animate-spin" />
        <p className="text-xs font-mono-cad uppercase tracking-widest">
          Loading Client 3D Model...
        </p>
      </div>
    ),
  }
);

type PublicShowcase = Omit<ClientShowcase, "accessPasscodeHash">;

interface ClientShowcaseViewProps {
  locked: boolean;
  lockedInfo?: {
    slug: string;
    referenceCode: string;
    title: string;
    clientName: string;
  };
  showcase?: PublicShowcase;
}

function downloadHref(url: string): string {
  if (url.startsWith("/api/files/")) {
    return url.includes("?") ? `${url}&download=1` : `${url}?download=1`;
  }
  return url;
}

export default function ClientShowcaseView({
  locked,
  lockedInfo,
  showcase,
}: ClientShowcaseViewProps) {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [layout, setLayout] = useState<"split" | "2d" | "3d">("split");

  const baseProject = useMemo(() => {
    const templateId = showcase?.model3D.templateProjectId;
    return (
      ARCHITECTURAL_PROJECTS.find((p) => p.id === templateId) ??
      ARCHITECTURAL_PROJECTS[0]
    );
  }, [showcase]);

  const customPlates: DownloadablePlanPlate[] = useMemo(() => {
    if (!showcase) return [];
    return showcase.plans2D.map((p) => ({
      src: p.url,
      title: p.title,
      type: p.type,
      caption: p.caption,
      fileName: p.fileName,
      mimeType: p.mimeType,
    }));
  }, [showcase]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lockedInfo) return;
    setUnlockError(null);
    setUnlocking(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "reference",
          referenceCode: lockedInfo.referenceCode,
          passcode,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setUnlockError(data.error || "Incorrect access passcode.");
        setUnlocking(false);
        return;
      }
      router.refresh();
    } catch {
      setUnlockError("Network error while unlocking showcase.");
      setUnlocking(false);
    }
  };

  if (locked || !showcase) {
    return (
      <section className="min-h-[85vh] pt-32 pb-20 px-4 blueprint-grid flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-[#dfe4dc] shadow-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#e7f3eb] text-[#1f7a44] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
              PRIVATE CLIENT SHOWCASE · {lockedInfo?.referenceCode}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#111814]">
              {lockedInfo?.title || "Client Project Showcase"}
            </h1>
            <p className="text-sm text-[#4b5750]">
              Prepared for <strong>{lockedInfo?.clientName}</strong>. Enter your
              access passcode from Geoplanarcs to view &amp; download your 2D
              plans and 3D model.
            </p>
          </div>

          {unlockError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {unlockError}
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter client access passcode"
              className="w-full px-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm"
            />
            <button
              type="submit"
              disabled={unlocking}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1f7a44] hover:bg-[#175e34] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {unlocking ? "Unlocking..." : "Unlock My Plans & 3D Model"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center">
            <Link
              href="/login"
              className="text-xs font-semibold text-[#1f7a44] hover:underline"
            >
              Or sign in with your email &amp; password
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="pt-24 pb-20 bg-[#f7f6f2] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-6">
        {/* Client Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#dfe4dc] shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/portal"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4b5750] hover:text-[#111814]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Client Portal
                </Link>
                <span className="text-[#cbd5ce]">/</span>
                <span className="px-2.5 py-0.5 rounded-md bg-[#e7f3eb] text-[#175e34] text-xs font-mono-cad font-semibold">
                  REF: {showcase.referenceCode}
                </span>
                <span className="text-xs font-mono-cad text-[#4b5750]">
                  Prepared for {showcase.clientName}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111814]">
                {showcase.title}
              </h1>
              <p className="text-sm text-[#4b5750] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#1f7a44]" />
                {showcase.location} · {showcase.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-[#f0f2ed] p-1.5 rounded-2xl border border-[#dfe4dc] self-start lg:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setLayout("split")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  layout === "split"
                    ? "bg-[#111814] text-white"
                    : "text-[#4b5750]"
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                Split 2D + 3D
              </button>
              <button
                type="button"
                onClick={() => setLayout("2d")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  layout === "2d"
                    ? "bg-[#111814] text-white"
                    : "text-[#4b5750]"
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                2D Plans
              </button>
              <button
                type="button"
                onClick={() => setLayout("3d")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  layout === "3d"
                    ? "bg-[#111814] text-white"
                    : "text-[#4b5750]"
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                3D Model
              </button>
            </div>
          </div>

          {showcase.notesForClient && (
            <div className="p-4 rounded-2xl bg-[#e7f3eb]/70 border border-[#cde3d4] flex items-start gap-3">
              <MessageSquareText className="w-5 h-5 text-[#1f7a44] shrink-0 mt-0.5" />
              <div className="text-sm text-[#111814]">
                <span className="font-semibold text-[#175e34]">
                  Architect&apos;s Note:{" "}
                </span>
                {showcase.notesForClient}
              </div>
            </div>
          )}
        </div>

        {/* Synchronized 2D & 3D Studio */}
        <div
          className={`grid gap-6 ${
            layout === "split" ? "grid-cols-1 xl:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {(layout === "split" || layout === "2d") && (
            <div className="min-h-[520px] xl:h-[600px]">
              <Plan2DViewer
                project={baseProject}
                selectedRoomId={selectedRoomId}
                onSelectRoom={setSelectedRoomId}
                customPlates={customPlates}
                initialMode={customPlates.length > 0 ? "plates" : "cad"}
              />
            </div>
          )}

          {(layout === "split" || layout === "3d") && (
            <div className="min-h-[520px] xl:h-[600px]">
              <Model3DViewer
                project={baseProject}
                selectedRoomId={selectedRoomId}
                onSelectRoom={setSelectedRoomId}
                customModelUrl={
                  showcase.model3D.mode === "glb"
                    ? showcase.model3D.fileUrl
                    : undefined
                }
                customModelFileName={showcase.model3D.fileName}
              />
            </div>
          )}
        </div>

        {/* Downloadable Plans Package + Specs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#dfe4dc] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
                  Download Package
                </p>
                <h2 className="font-display text-xl font-bold text-[#111814] mt-0.5">
                  2D Architectural Plans &amp; 3D Assets
                </h2>
              </div>
              {showcase.model3D.mode === "glb" && showcase.model3D.fileUrl && (
                <a
                  href={downloadHref(showcase.model3D.fileUrl)}
                  download={showcase.model3D.fileName || "model.glb"}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111814] hover:bg-[#1f7a44] text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download 3D Model (.glb)
                </a>
              )}
            </div>

            {showcase.plans2D.length === 0 ? (
              <p className="text-sm text-[#4b5750]">
                No custom 2D sheets uploaded yet—use the 2D CAD Blueprint SVG/PNG
                download buttons in the viewer above.
              </p>
            ) : (
              <div className="space-y-3">
                {showcase.plans2D.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#f7f6f2] border border-[#e2e5df]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#e7f3eb] text-[#1f7a44] flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm text-[#111814]">
                          {plan.title}
                        </h3>
                        <p className="text-xs text-[#4b5750] mt-0.5">
                          {plan.type} · {plan.caption}
                        </p>
                      </div>
                    </div>
                    <a
                      href={downloadHref(plan.url)}
                      download={plan.fileName}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1f7a44] hover:bg-[#175e34] text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Plan
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#dfe4dc] space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111814]">
              Project Specifications
            </h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: "Plot Size", value: showcase.specs.plotSize },
                { label: "Total Area", value: showcase.specs.totalArea },
                { label: "Levels", value: showcase.specs.levels },
                { label: "Bedrooms", value: showcase.specs.bedrooms },
                { label: "Bathrooms", value: showcase.specs.bathrooms },
                { label: "CAD Scale", value: showcase.specs.scale },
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
          </div>
        </div>
      </div>
    </div>
  );
}

