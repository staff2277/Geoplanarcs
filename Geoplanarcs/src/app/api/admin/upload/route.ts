import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { UPLOADS_DIR } from "@/lib/storage";

const ALLOWED_2D_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg", ".pdf"]);
const ALLOWED_3D_EXT = new Set([".glb", ".gltf"]);
const MAX_BYTES = 50 * 1024 * 1024; // 50 MB

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "2d-plan");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 50 MB upload limit." },
        { status: 400 }
      );
    }

    const origName = path.basename(file.name);
    const ext = path.extname(origName).toLowerCase();
    const allowed = kind === "3d-model" ? ALLOWED_3D_EXT : ALLOWED_2D_EXT;

    if (!allowed.has(ext)) {
      return NextResponse.json(
        {
          error:
            kind === "3d-model"
              ? "Only .glb or .gltf 3D model files are supported."
              : "Supported 2D plan formats: PNG, JPG, WEBP, SVG, PDF.",
        },
        { status: 400 }
      );
    }

    const baseSafe = origName
      .replace(ext, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .slice(0, 48);
    const storedName = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}-${baseSafe}${ext}`;

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(UPLOADS_DIR, storedName), bytes);

    return NextResponse.json({
      url: `/api/files/${encodeURIComponent(storedName)}`,
      storedName,
      originalName: origName,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process file upload." },
      { status: 500 }
    );
  }
}

