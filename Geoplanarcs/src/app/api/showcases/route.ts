import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, hashPassword } from "@/lib/auth";
import {
  createOrUpdateClientUser,
  listShowcases,
  sanitizeSlug,
  saveShowcase,
} from "@/lib/storage";
import type { ClientShowcase, CustomModel3DAsset, CustomPlanAsset } from "@/lib/types";

function stripSensitive(s: ClientShowcase) {
  const { accessPasscodeHash: _removed, ...rest } = s;
  void _removed;
  return rest;
}

export async function GET() {
  const user = await getSessionUser();
  const all = await listShowcases();

  if (user?.role === "admin") {
    return NextResponse.json({ showcases: all.map(stripSensitive) });
  }

  const filtered = all.filter((s) => {
    if (s.isPublicLink) return true;
    if (!user) return false;
    return (
      s.clientId === user.id ||
      s.clientEmail.toLowerCase() === user.email.toLowerCase()
    );
  });

  return NextResponse.json({ showcases: filtered.map(stripSensitive) });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      title: string;
      subtitle?: string;
      location: string;
      category?: string;
      summary: string;
      clientName: string;
      clientEmail: string;
      clientPasscode: string;
      isPublicLink?: boolean;
      notesForClient?: string;
      specs?: Partial<ClientShowcase["specs"]>;
      plans2D?: CustomPlanAsset[];
      model3D?: CustomModel3DAsset;
    };

    if (
      !body.title?.trim() ||
      !body.clientName?.trim() ||
      !body.clientEmail?.trim() ||
      !body.clientPasscode?.trim()
    ) {
      return NextResponse.json(
        {
          error:
            "Project title, client name, client email, and access passcode are required.",
        },
        { status: 400 }
      );
    }

    const clientRecord = await createOrUpdateClientUser({
      name: body.clientName,
      email: body.clientEmail,
      password: body.clientPasscode,
    });

    const baseSlug = sanitizeSlug(`${body.clientName}-${body.title}`) || "client-showcase";
    const uniqueSuffix = crypto.randomBytes(2).toString("hex");
    const existing = await listShowcases();
    const slugTaken = existing.some((s) => s.slug === baseSlug);
    const slug = slugTaken ? `${baseSlug}-${uniqueSuffix}` : baseSlug;

    const refNumber = String(existing.length + 1).padStart(2, "0");
    const now = new Date().toISOString();

    const showcase: ClientShowcase = {
      id: `sc-${crypto.randomBytes(5).toString("hex")}`,
      slug,
      referenceCode: `GP-CL-2026-${refNumber}`,
      title: body.title.trim(),
      subtitle:
        body.subtitle?.trim() ||
        `Custom Architectural Package for ${body.clientName.trim()}`,
      location: body.location?.trim() || "Hohoe, Ghana",
      category: body.category?.trim() || "Custom Client Commission",
      summary:
        body.summary?.trim() ||
        "Tailored 2D architectural plans and interactive 3D showcase model.",
      clientId: clientRecord.id,
      clientName: clientRecord.name,
      clientEmail: clientRecord.email,
      accessPasscodeHash: hashPassword(body.clientPasscode.trim()),
      isPublicLink: Boolean(body.isPublicLink),
      specs: {
        plotSize: body.specs?.plotSize || "24m × 20m",
        totalArea: body.specs?.totalArea || "240 m²",
        footprint: body.specs?.footprint || "16m × 14m",
        levels: body.specs?.levels || "Single / Two Storey",
        bedrooms: body.specs?.bedrooms || "3 Suites",
        bathrooms: body.specs?.bathrooms || "3 Baths",
        scale: body.specs?.scale || "1 : 100",
        estimatedTimeline: body.specs?.estimatedTimeline || "8 Months",
      },
      notesForClient:
        body.notesForClient?.trim() ||
        "Prepared by Geoplanarcs Architecture Studio. Download your 2D plans or explore the interactive 3D model below.",
      plans2D: body.plans2D ?? [],
      model3D: body.model3D ?? {
        mode: "parametric",
        templateProjectId: "volta-courtyard-villa",
      },
      createdAt: now,
      updatedAt: now,
    };

    await saveShowcase(showcase);
    return NextResponse.json(
      { showcase: stripSensitive(showcase) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create client showcase." },
      { status: 500 }
    );
  }
}

