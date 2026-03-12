import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const MODELS_DIR = path.join(process.cwd(), "3d-models");

const MIME: Record<string, string> = {
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: pathSegments } = await params;
  const relPath = pathSegments.join("/");

  // Security: reject any path traversal attempts
  if (relPath.includes("..")) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const filePath = path.join(MODELS_DIR, relPath);

  // Ensure resolved path is still inside MODELS_DIR
  if (!filePath.startsWith(MODELS_DIR + path.sep)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  try {
    const buffer = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] ?? "application/octet-stream";

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
