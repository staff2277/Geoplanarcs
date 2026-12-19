import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { readUploadedFile } from "@/lib/storage";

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

  const data = await readUploadedFile(safeName);
  if (!data) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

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

  return new NextResponse(new Uint8Array(data), { status: 200, headers });
}
