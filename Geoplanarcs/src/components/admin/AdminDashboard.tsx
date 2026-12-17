"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Upload,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  Box,
  FileImage,
  ShieldCheck,
  Users,
  FolderKanban,
  Globe,
  Lock,
} from "lucide-react";
import { ARCHITECTURAL_PROJECTS } from "@/data/projects";
import type {
  ClientShowcase,
  CustomModel3DAsset,
  CustomPlanAsset,
} from "@/lib/types";

type PublicShowcase = Omit<ClientShowcase, "accessPasscodeHash">;

interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface AdminDashboardProps {
  initialShowcases: PublicShowcase[];
  initialUsers: AdminUserSummary[];
  adminName: string;
}

export default function AdminDashboard({
  initialShowcases,
  initialUsers,
  adminName,
}: AdminDashboardProps) {
  const [showcases, setShowcases] = useState<PublicShowcase[]>(initialShowcases);
  const [users] = useState<AdminUserSummary[]>(initialUsers);
  const [activeTab, setActiveTab] = useState<"create" | "manage" | "clients">(
    "manage"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Create Showcase Form State
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPasscode, setClientPasscode] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [location, setLocation] = useState("Hohoe, Volta Region");
  const [summary, setSummary] = useState("");
  const [notesForClient, setNotesForClient] = useState("");
  const [isPublicLink, setIsPublicLink] = useState(false);

  const [plotSize, setPlotSize] = useState("24m × 20m (480 m²)");
  const [totalArea, setTotalArea] = useState("240 m²");
  const [levels, setLevels] = useState("1 Storey");
  const [bedrooms, setBedrooms] = useState("3 Suites");
  const [bathrooms, setBathrooms] = useState("3 Baths");

  // Uploaded 2D plans & 3D model
  const [plans2D, setPlans2D] = useState<CustomPlanAsset[]>([]);
  const [planTitleInput, setPlanTitleInput] = useState("Ground Floor Plan");
  const [planTypeInput, setPlanTypeInput] = useState("2D Architectural Plan");
  const [planCaptionInput, setPlanCaptionInput] = useState(
    "Dimensioned spatial layout prepared for client review."
  );
  const [uploading2D, setUploading2D] = useState(false);

  const [modelMode, setModelMode] = useState<"glb" | "parametric">("parametric");
  const [templateProjectId, setTemplateProjectId] = useState(
    ARCHITECTURAL_PROJECTS[0].id
  );
  const [customGlb, setCustomGlb] = useState<{
    url: string;
    fileName: string;
  } | null>(null);
  const [uploading3D, setUploading3D] = useState(false);

  const handleUpload2DPlan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading2D(true);
    setStatusMsg(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "2d-plan");

      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        url?: string;
        originalName?: string;
        mimeType?: string;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setStatusMsg({
          type: "err",
          text: data.error || "2D plan upload failed.",
        });
      } else {
        const asset: CustomPlanAsset = {
          id: `pl-${Date.now()}`,
          title: planTitleInput.trim() || data.originalName || "2D Floor Plan",
          type: planTypeInput.trim() || "2D Drawing",
          caption: planCaptionInput.trim() || "Uploaded architectural drawing.",
          url: data.url,
          fileName: data.originalName || "plan",
          mimeType: data.mimeType || "image/png",
          uploadedAt: new Date().toISOString(),
        };
        setPlans2D((prev) => [...prev, asset]);
        setStatusMsg({
          type: "ok",
          text: `Uploaded 2D plan "${asset.title}".`,
        });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error uploading 2D plan." });
    } finally {
      setUploading2D(false);
      e.target.value = "";
    }
  };

  const handleUpload3DModel = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading3D(true);
    setStatusMsg(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "3d-model");

      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        url?: string;
        originalName?: string;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setStatusMsg({
          type: "err",
          text: data.error || "3D model upload failed.",
        });
      } else {
        setCustomGlb({
          url: data.url,
          fileName: data.originalName || "model.glb",
        });
        setModelMode("glb");
        setStatusMsg({
          type: "ok",
          text: `Uploaded 3D model "${data.originalName}".`,
        });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error uploading 3D model." });
    } finally {
      setUploading3D(false);
      e.target.value = "";
    }
  };

  const handleCreateShowcase = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);

    const model3D: CustomModel3DAsset =
      modelMode === "glb" && customGlb
        ? {
            mode: "glb",
            fileUrl: customGlb.url,
            fileName: customGlb.fileName,
            templateProjectId,
          }
        : {
            mode: "parametric",
            templateProjectId,
          };

    try {
      const res = await fetch("/api/showcases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          location,
          summary,
          clientName,
          clientEmail,
          clientPasscode,
          isPublicLink,
          notesForClient,
          specs: {
            plotSize,
            totalArea,
            levels,
            bedrooms,
            bathrooms,
          },
          plans2D,
          model3D,
        }),
      });

      const data = (await res.json()) as {
        showcase?: PublicShowcase;
        error?: string;
      };

      if (!res.ok || !data.showcase) {
        setStatusMsg({
          type: "err",
          text: data.error || "Could not create client showcase.",
        });
        setSubmitting(false);
        return;
      }

      setShowcases((prev) => [data.showcase!, ...prev]);
      setStatusMsg({
        type: "ok",
        text: `Created showcase "${data.showcase.title}" (Ref: ${data.showcase.referenceCode}).`,
      });

      // Reset creation fields
      setClientName("");
      setClientEmail("");
      setClientPasscode("");
      setTitle("");
      setSubtitle("");
      setSummary("");
      setNotesForClient("");
      setPlans2D([]);
      setCustomGlb(null);
      setActiveTab("manage");
    } catch {
      setStatusMsg({ type: "err", text: "Failed to save client showcase." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAppend2DPlanToExisting = async (
    sc: PublicShowcase,
    file: File
  ) => {
    setStatusMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", "2d-plan");
    const upRes = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const upData = (await upRes.json()) as {
      url?: string;
      originalName?: string;
      mimeType?: string;
      error?: string;
    };
    if (!upRes.ok || !upData.url) {
      setStatusMsg({ type: "err", text: upData.error || "Upload failed." });
      return;
    }

    const newPlan: CustomPlanAsset = {
      id: `pl-${Date.now()}`,
      title: upData.originalName?.replace(/\.[^.]+$/, "") || "2D Plan Sheet",
      type: "Client Drawing Sheet",
      caption: "Added via Geoplanarcs Admin Studio.",
      url: upData.url,
      fileName: upData.originalName || "plan.png",
      mimeType: upData.mimeType || "image/png",
      uploadedAt: new Date().toISOString(),
    };

    const patchRes = await fetch(`/api/showcases/${sc.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plans2D: [...sc.plans2D, newPlan] }),
    });
    const patchData = (await patchRes.json()) as {
      showcase?: PublicShowcase;
      error?: string;
    };
    if (patchRes.ok && patchData.showcase) {
      setShowcases((prev) =>
        prev.map((item) => (item.id === sc.id ? patchData.showcase! : item))
      );
      setStatusMsg({
        type: "ok",
        text: `Added "${newPlan.title}" to ${sc.title}.`,
      });
    }
  };

  const handleSwap3DOnExisting = async (sc: PublicShowcase, file: File) => {
    setStatusMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", "3d-model");
    const upRes = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const upData = (await upRes.json()) as {
      url?: string;
      originalName?: string;
      error?: string;
    };
    if (!upRes.ok || !upData.url) {
      setStatusMsg({ type: "err", text: upData.error || "3D upload failed." });
      return;
    }

    const patchRes = await fetch(`/api/showcases/${sc.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model3D: {
          mode: "glb",
          fileUrl: upData.url,
          fileName: upData.originalName || "model.glb",
          templateProjectId: sc.model3D.templateProjectId,
        },
      }),
    });
    const patchData = (await patchRes.json()) as { showcase?: PublicShowcase };
    if (patchRes.ok && patchData.showcase) {
      setShowcases((prev) =>
        prev.map((item) => (item.id === sc.id ? patchData.showcase! : item))
      );
      setStatusMsg({
        type: "ok",
        text: `Updated 3D model for ${sc.title}.`,
      });
    }
  };

  const handleToggleVisibility = async (sc: PublicShowcase) => {
    const res = await fetch(`/api/showcases/${sc.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublicLink: !sc.isPublicLink }),
    });
    const data = (await res.json()) as { showcase?: PublicShowcase };
    if (res.ok && data.showcase) {
      setShowcases((prev) =>
        prev.map((item) => (item.id === sc.id ? data.showcase! : item))
      );
    }
  };

  const handleDeleteShowcase = async (sc: PublicShowcase) => {
    const res = await fetch(`/api/showcases/${sc.slug}`, { method: "DELETE" });
    if (res.ok) {
      setShowcases((prev) => prev.filter((item) => item.id !== sc.id));
      setStatusMsg({ type: "ok", text: `Deleted showcase "${sc.title}".` });
    }
  };

  const copyClientLink = (sc: PublicShowcase) => {
    const url = `${window.location.origin}/showcase/${sc.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(sc.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#f7f6f2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
        {/* Admin Header */}
        <div className="bg-[#0e1310] text-white rounded-3xl p-8 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2db32d]/20 border border-[#2db32d]/40 text-[#6ee77a] text-xs font-mono-cad uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Studio · {adminName}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              Client 2D Plans &amp; 3D Model Manager
            </h1>
            <p className="text-sm text-white/70 max-w-2xl">
              Upload bespoke 2D drawings and Three.js `.glb`/`.gltf` 3D models
              assigned to specific potential clients, with shareable reference
              links and downloadable plan packages.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("manage")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "manage"
                  ? "bg-[#2db32d] text-[#08120a]"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <FolderKanban className="w-4 h-4" />
              Showcases ({showcases.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("create")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "create"
                  ? "bg-[#2db32d] text-[#08120a]"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <Plus className="w-4 h-4" />
              New Client Showcase
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("clients")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "clients"
                  ? "bg-[#2db32d] text-[#08120a]"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <Users className="w-4 h-4" />
              Clients ({users.filter((u) => u.role === "client").length})
            </button>
          </div>
        </div>

        {statusMsg && (
          <div
            className={`p-4 rounded-2xl border text-sm font-medium ${
              statusMsg.type === "ok"
                ? "bg-[#e7f3eb] border-[#1f7a44]/30 text-[#14532d]"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* TAB 1: MANAGE SHOWCASES */}
        {activeTab === "manage" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {showcases.map((sc) => (
              <div
                key={sc.id}
                className="bg-white rounded-3xl p-7 border border-[#dfe4dc] shadow-xs space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#e7f3eb] text-[#175e34] text-xs font-mono-cad font-semibold">
                        {sc.referenceCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(sc)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-medium border cursor-pointer ${
                          sc.isPublicLink
                            ? "bg-amber-50 border-amber-200 text-amber-800"
                            : "bg-[#f7f6f2] border-[#dfe4dc] text-[#4b5750]"
                        }`}
                      >
                        {sc.isPublicLink ? (
                          <>
                            <Globe className="w-3 h-3" /> Direct Link
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" /> Passcode Protected
                          </>
                        )}
                      </button>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#111814] mt-2">
                      {sc.title}
                    </h2>
                    <p className="text-xs text-[#4b5750] mt-0.5">
                      Client: <strong className="text-[#111814]">{sc.clientName}</strong> ({sc.clientEmail})
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteShowcase(sc)}
                    title="Delete showcase"
                    className="p-2 rounded-xl text-[#4b5750] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Assets Summary */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#f7f6f2] border border-[#e6e9e3] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-cad text-[#1f7a44] font-semibold">
                        2D PLANS ({sc.plans2D.length})
                      </span>
                      <label className="text-[11px] font-semibold text-[#111814] hover:text-[#1f7a44] cursor-pointer underline">
                        + Add Sheet
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp,.svg,.pdf"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleAppend2DPlanToExisting(sc, f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                    <p className="text-[#4b5750] truncate">
                      {sc.plans2D.map((p) => p.title).join(", ") || "None yet"}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#f7f6f2] border border-[#e6e9e3] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-cad text-[#1f7a44] font-semibold">
                        3D MODEL
                      </span>
                      <label className="text-[11px] font-semibold text-[#111814] hover:text-[#1f7a44] cursor-pointer underline">
                        Upload .GLB
                        <input
                          type="file"
                          accept=".glb,.gltf"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleSwap3DOnExisting(sc, f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                    <p className="text-[#4b5750] truncate">
                      {sc.model3D.mode === "glb"
                        ? sc.model3D.fileName || "Custom .GLB"
                        : `Parametric (${sc.model3D.templateProjectId})`}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#ecefe9]">
                  <Link
                    href={`/showcase/${sc.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1f7a44] text-white text-xs font-semibold hover:bg-[#175e34] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Preview Showcase
                  </Link>
                  <button
                    type="button"
                    onClick={() => copyClientLink(sc)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f0f2ed] hover:bg-[#e2e7dd] text-[#111814] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {copiedId === sc.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1f7a44]" />
                        Link Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Client Link
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: CREATE NEW CLIENT SHOWCASE */}
        {activeTab === "create" && (
          <form
            onSubmit={handleCreateShowcase}
            className="bg-white rounded-3xl p-8 sm:p-10 border border-[#dfe4dc] shadow-xs space-y-8"
          >
            <div>
              <h2 className="font-display text-2xl font-bold text-[#111814]">
                Create Custom Client Showcase
              </h2>
              <p className="text-sm text-[#4b5750] mt-1">
                Assign a private reference code, upload custom 2D floor plans,
                and attach a Three.js `.glb`/`.gltf` model or parametric base.
              </p>
            </div>

            {/* Client Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-mono-cad uppercase text-[#4b5750] mb-1.5">
                  Potential Client Name *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ama Serwaa Mensah"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d5dad2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono-cad uppercase text-[#4b5750] mb-1.5">
                  Client Email (Login) *
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="ama@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d5dad2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono-cad uppercase text-[#4b5750] mb-1.5">
                  Client Access Passcode *
                </label>
                <input
                  type="text"
                  required
                  value={clientPasscode}
                  onChange={(e) => setClientPasscode(e.target.value)}
                  placeholder="e.g. Serwaa2026!"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d5dad2] text-sm"
                />
              </div>
            </div>

            {/* Project Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-[#ecefe9]">
              <div>
                <label className="block text-xs font-mono-cad uppercase text-[#4b5750] mb-1.5">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Mensah Ridge 4-Bed Residence"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d5dad2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono-cad uppercase text-[#4b5750] mb-1.5">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Preliminary Concept & 3D Massing"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d5dad2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono-cad uppercase text-[#4b5750] mb-1.5">
                  Site Location *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d5dad2] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div>
                <label className="block text-[11px] font-mono-cad uppercase text-[#4b5750] mb-1">
                  Plot Size
                </label>
                <input
                  type="text"
                  value={plotSize}
                  onChange={(e) => setPlotSize(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#d5dad2] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-cad uppercase text-[#4b5750] mb-1">
                  Total Area
                </label>
                <input
                  type="text"
                  value={totalArea}
                  onChange={(e) => setTotalArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#d5dad2] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-cad uppercase text-[#4b5750] mb-1">
                  Levels
                </label>
                <input
                  type="text"
                  value={levels}
                  onChange={(e) => setLevels(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#d5dad2] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-cad uppercase text-[#4b5750] mb-1">
                  Bedrooms
                </label>
                <input
                  type="text"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#d5dad2] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-cad uppercase text-[#4b5750] mb-1">
                  Bathrooms
                </label>
                <input
                  type="text"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#d5dad2] text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-mono-cad uppercase text-[#4b5750] mb-1.5">
                  Project Summary
                </label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Architectural overview for this client's brief..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d5dad2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono-cad uppercase text-[#4b5750] mb-1.5">
                  Architect Notes for Client
                </label>
                <textarea
                  rows={3}
                  value={notesForClient}
                  onChange={(e) => setNotesForClient(e.target.value)}
                  placeholder="Review notes, revision highlights, or permit instructions..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d5dad2] text-sm"
                />
              </div>
            </div>

            {/* 2D Plans Upload Section */}
            <div className="p-6 rounded-2xl bg-[#f7f6f2] border border-[#dfe4dc] space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-cad uppercase tracking-wider text-[#1f7a44] font-semibold">
                <FileImage className="w-4 h-4" />
                Step 1 · Upload Custom 2D Plans (PNG, JPG, SVG, PDF)
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  value={planTitleInput}
                  onChange={(e) => setPlanTitleInput(e.target.value)}
                  placeholder="Sheet Title (e.g. Ground Floor Plan)"
                  className="px-3.5 py-2 rounded-xl border border-[#d5dad2] bg-white text-sm"
                />
                <input
                  type="text"
                  value={planTypeInput}
                  onChange={(e) => setPlanTypeInput(e.target.value)}
                  placeholder="Sheet Type (e.g. Elevation / Survey)"
                  className="px-3.5 py-2 rounded-xl border border-[#d5dad2] bg-white text-sm"
                />
                <input
                  type="text"
                  value={planCaptionInput}
                  onChange={(e) => setPlanCaptionInput(e.target.value)}
                  placeholder="Brief caption"
                  className="px-3.5 py-2 rounded-xl border border-[#d5dad2] bg-white text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111814] hover:bg-[#1f7a44] text-white text-xs font-semibold transition-colors cursor-pointer">
                  <Upload className="w-4 h-4" />
                  {uploading2D ? "Uploading 2D Plan..." : "Choose 2D Plan File"}
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.svg,.pdf"
                    className="hidden"
                    disabled={uploading2D}
                    onChange={handleUpload2DPlan}
                  />
                </label>
                <span className="text-xs text-[#4b5750]">
                  {plans2D.length} sheet(s) attached
                </span>
              </div>

              {plans2D.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {plans2D.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white border border-[#dfe4dc]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#111814] truncate">
                          {p.title}
                        </p>
                        <p className="text-[11px] text-[#4b5750] truncate">
                          {p.fileName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPlans2D((prev) => prev.filter((x) => x.id !== p.id))
                        }
                        className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3D Model Section */}
            <div className="p-6 rounded-2xl bg-[#f7f6f2] border border-[#dfe4dc] space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-cad uppercase tracking-wider text-[#1f7a44] font-semibold">
                <Box className="w-4 h-4" />
                Step 2 · Configure 3D Three.js Model
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setModelMode("parametric")}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    modelMode === "parametric"
                      ? "bg-[#1f7a44] text-white border-[#1f7a44]"
                      : "bg-white text-[#111814] border-[#d5dad2]"
                  }`}
                >
                  Parametric 3D Base Model
                </button>
                <button
                  type="button"
                  onClick={() => setModelMode("glb")}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    modelMode === "glb"
                      ? "bg-[#1f7a44] text-white border-[#1f7a44]"
                      : "bg-white text-[#111814] border-[#d5dad2]"
                  }`}
                >
                  Custom Uploaded .GLB / .GLTF Model
                </button>
              </div>

              {modelMode === "parametric" ? (
                <div>
                  <label className="block text-xs text-[#4b5750] mb-1.5">
                    Select Architectural 3D &amp; CAD Reference Base
                  </label>
                  <select
                    value={templateProjectId}
                    onChange={(e) => setTemplateProjectId(e.target.value)}
                    className="w-full md:w-96 px-4 py-2.5 rounded-xl border border-[#d5dad2] bg-white text-sm"
                  >
                    {ARCHITECTURAL_PROJECTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} · {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111814] hover:bg-[#1f7a44] text-white text-xs font-semibold transition-colors cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploading3D
                      ? "Uploading 3D Model..."
                      : "Upload .GLB / .GLTF File"}
                    <input
                      type="file"
                      accept=".glb,.gltf"
                      className="hidden"
                      disabled={uploading3D}
                      onChange={handleUpload3DModel}
                    />
                  </label>
                  {customGlb && (
                    <span className="text-xs font-mono-cad text-[#175e34] bg-[#e7f3eb] px-3 py-1.5 rounded-lg">
                      Attached: {customGlb.fileName}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <label className="inline-flex items-center gap-2.5 text-sm text-[#111814] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublicLink}
                  onChange={(e) => setIsPublicLink(e.target.checked)}
                  className="w-4 h-4 accent-[#1f7a44]"
                />
                <span>
                  Allow direct shareable link without passcode (off = requires
                  client login or access passcode)
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1f7a44] hover:bg-[#175e34] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {submitting ? "Saving Showcase..." : "Publish Client Showcase"}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: CLIENT ACCOUNTS */}
        {activeTab === "clients" && (
          <div className="bg-white rounded-3xl p-8 border border-[#dfe4dc] shadow-xs">
            <h2 className="font-display text-xl font-bold text-[#111814] mb-5">
              Registered Potential Client Accounts
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#ecefe9] text-xs font-mono-cad uppercase text-[#4b5750]">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f2ed]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3.5 pr-4 font-semibold text-[#111814]">
                        {u.name}
                      </td>
                      <td className="py-3.5 pr-4 text-[#4b5750]">{u.email}</td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-mono-cad uppercase ${
                            u.role === "admin"
                              ? "bg-[#111814] text-white"
                              : "bg-[#e7f3eb] text-[#175e34]"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 text-xs font-mono-cad text-[#4b5750]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

