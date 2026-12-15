import Link from "next/link";
import { CheckCircle2, ArrowLeft, Box } from "lucide-react";

export default function ThankYouPage() {
  return (
    <section className="min-h-[82vh] flex items-center justify-center px-4 pt-28 pb-16 blueprint-grid">
      <div className="max-w-lg w-full bg-white rounded-3xl p-10 border border-[#e2e5df] shadow-lg text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[#e7f3eb] text-[#1f7a44] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono-cad uppercase tracking-widest text-[#1f7a44]">
            MESSAGE RECEIVED
          </p>
          <h1 className="font-display text-3xl font-bold text-[#111814]">
            Thank You!
          </h1>
          <p className="text-[#4b5750] text-base">
            Your project inquiry has been sent successfully. A member of the
            Geoplanarcs team will contact you shortly.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111814] text-white text-sm font-semibold hover:bg-[#1f7a44] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/plans-3d"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#e7f3eb] text-[#175e34] text-sm font-semibold hover:bg-[#d5ebd9] transition-colors"
          >
            <Box className="w-4 h-4" />
            Explore 2D &amp; 3D Studio
          </Link>
        </div>
      </div>
    </section>
  );
}

