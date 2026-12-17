import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  deleteShowcase,
  findShowcaseById,
  findShowcaseBySlug,
  saveShowcase,
} from "@/lib/storage";
import type { ClientShowcase, CustomModel3DAsset, CustomPlanAsset } from "@/lib/types";

function stripSensitive(s: ClientShowcase) {
  const { accessPasscodeHash: _removed, ...rest } = s;
  void _removed;
  return rest;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const showcase = await findShowcaseBySlug(slug);
  if (!showcase) {
    return NextResponse.json({ error: "Showcase not found." }, { status: 404 });
  }

  const user = await getSessionUser();
  const isAuthorized =
    showcase.isPublicLink ||
    user?.role === "admin" ||
    (user &&
      (user.id === showcase.clientId ||
        user.email.toLowerCase() === showcase.clientEmail.toLowerCase()));

  if (!isAuthorized) {
    return NextResponse.json(
      {
        error: "Passcode or client sign-in required.",
        locked: true,
        referenceCode: showcase.referenceCode,
        title: showcase.title,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ showcase: stripSensitive(showcase) });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { slug } = await context.params;
  const existing =
    (await findShowcaseBySlug(slug)) || (await findShowcaseById(slug));

  if (!existing) {
    return NextResponse.json({ error: "Showcase not found." }, { status: 404 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      subtitle?: string;
      location?: string;
      summary?: string;
      notesForClient?: string;
      isPublicLink?: boolean;
      plans2D?: CustomPlanAsset[];
      model3D?: CustomModel3DAsset;
    };

    const updated: ClientShowcase = {
      ...existing,
      title: body.title?.trim() || existing.title,
      subtitle: body.subtitle?.trim() ?? existing.subtitle,
      location: body.location?.trim() ?? existing.location,
      summary: body.summary?.trim() ?? existing.summary,
      notesForClient: body.notesForClient ?? existing.notesForClient,
      isPublicLink:
        typeof body.isPublicLink === "boolean"
          ? body.isPublicLink
          : existing.isPublicLink,
      plans2D: body.plans2D ?? existing.plans2D,
      model3D: body.model3D ?? existing.model3D,
      updatedAt: new Date().toISOString(),
    };

    await saveShowcase(updated);
    return NextResponse.json({ showcase: stripSensitive(updated) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update showcase." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { slug } = await context.params;
  const existing =
    (await findShowcaseBySlug(slug)) || (await findShowcaseById(slug));
  if (!existing) {
    return NextResponse.json({ error: "Showcase not found." }, { status: 404 });
  }

  await deleteShowcase(existing.id);
  return NextResponse.json({ ok: true });
}

