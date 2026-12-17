import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { listShowcases } from "@/lib/storage";
import {
  Box,
  Download,
  FileText,
  ArrowUpRight,
  MapPin,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

function downloadHref(url: string): string {
  if (url.startsWith("/api/files/")) {
    return url.includes("?") ? `${url}&download=1` : `${url}?download=1`;
  }
  return url;
}

export default async function ClientPortalPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role === "admin") {
    redirect("/admin");
  }

  const allShowcases = await listShowcases();
  const assigned = allShowcases.filter(
    (s) =>
      s.clientId === user.id ||
      s.clientEmail.toLowerCase() === user.email.toLowerCase()
  );

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#f7f6f2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
        <div className="bg-white rounded-3xl p-8 border border-[#dfe4dc] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7f3eb] text-[#175e34] text-xs font-mono-cad uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" />
              Client Portal · {user.email}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111814]">
              Welcome, {user.name}
            </h1>
            <p className="text-sm sm:text-base text-[#4b5750]">
              Access your dedicated 2D architectural floor plans, download
              drawing packages, and explore your interactive Three.js 3D models.
            </p>
          </div>
          <Link
            href="/plans-3d"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#111814] text-white text-sm font-semibold hover:bg-[#1f7a44] transition-colors shrink-0"
          >
            <Box className="w-4 h-4" />
            Public 2D &amp; 3D Gallery
          </Link>
        </div>

        {assigned.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-[#dfe4dc] text-center space-y-3">
            <p className="font-display text-xl font-bold text-[#111814]">
              No Custom Showcases Assigned Yet
            </p>
            <p className="text-sm text-[#4b5750] max-w-md mx-auto">
              Your Geoplanarcs architect will assign your 2D drawing package and
              3D model here once ready.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {assigned.map((sc) => (
              <div
                key={sc.id}
                className="bg-white rounded-3xl p-7 border border-[#dfe4dc] shadow-xs flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="px-2.5 py-1 rounded-md bg-[#e7f3eb] text-[#175e34] text-xs font-mono-cad font-semibold">
                      REF: {sc.referenceCode}
                    </span>
                    <span className="text-xs font-mono-cad text-[#4b5750]">
                      {sc.specs.totalArea}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-[#111814]">
                    {sc.title}
                  </h2>
                  <p className="text-xs text-[#4b5750] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#1f7a44]" />
                    {sc.location} · {sc.specs.bedrooms}
                  </p>
                  <p className="text-sm text-[#4b5750] leading-relaxed">
                    {sc.summary}
                  </p>
                </div>

                {/* Quick Downloads */}
                <div className="space-y-2.5 pt-4 border-t border-[#ecefe9]">
                  <p className="text-xs font-mono-cad uppercase tracking-wider text-[#1f7a44]">
                    2D Plans &amp; Drawings ({sc.plans2D.length})
                  </p>
                  <div className="space-y-2">
                    {sc.plans2D.map((plan) => (
                      <div
                        key={plan.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#f7f6f2] border border-[#e6e9e3]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-[#1f7a44] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#111814] truncate">
                              {plan.title}
                            </p>
                            <p className="text-[11px] text-[#4b5750] truncate">
                              {plan.type}
                            </p>
                          </div>
                        </div>
                        <a
                          href={downloadHref(plan.url)}
                          download={plan.fileName}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#d5dad2] hover:border-[#1f7a44] text-xs font-semibold text-[#111814] shrink-0"
                        >
                          <Download className="w-3.5 h-3.5 text-[#1f7a44]" />
                          Download
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/showcase/${sc.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1f7a44] hover:bg-[#175e34] text-white font-semibold text-sm transition-colors"
                >
                  <Box className="w-4 h-4" />
                  Open Interactive 2D &amp; 3D Showcase
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

