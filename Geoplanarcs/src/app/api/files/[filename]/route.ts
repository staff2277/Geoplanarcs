import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { UPLOADS_DIR } from "@/lib/storage";

const MIME_MAP: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(decodeURIComponent(filename));
  const fullPath = path.join(UPLOADS_DIR, safeName);

  try {
    const data = await fs.readFile(fullPath);
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_MAP[ext] || "application/octet-stream";
    const download = req.nextUrl.searchParams.get("download") === "1";

    const headers = new Headers();
    headers.set("Content-Type", contentType);
    headers.set("Cache-Control", "public, max-age=3600");
    if (download) {
      headers.set(
        "Content-Disposition",
        `attachment; filename="${safeName.replace(/"/g, "")}"`
      );
    }

    return new NextResponse(data, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}

