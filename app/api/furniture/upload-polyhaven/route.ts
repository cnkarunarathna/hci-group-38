import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import JSZip from "jszip";
import { s3Client, S3_BUCKET_NAME } from "@/lib/s3";
import { Furniture } from "@/models/Furniture";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

let cached = (global as any).mongoose;
if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI as string)
      .then((instance) => instance);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

const MIME: Record<string, string> = {
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

function sanitizeSegment(segment: string): string {
  return segment.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function sanitizeRelativePath(path: string): string {
  const normalized = path.replace(/\\/g, "/").replace(/^\/+/, "");
  const safeParts = normalized
    .split("/")
    .filter(Boolean)
    .filter((part) => part !== "." && part !== "..")
    .map((part) => sanitizeSegment(part));
  return safeParts.join("/");
}

function getExt(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx === -1 ? "" : name.slice(idx).toLowerCase();
}

function toNumber(value: FormDataEntryValue | null, fallback: number): number {
  if (typeof value !== "string") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function stripCommonRoot(paths: string[]): string[] {
  if (paths.length === 0) return paths;
  const firstParts = paths.map((path) => path.split("/").filter(Boolean));
  const commonRoot = firstParts[0]?.[0];
  if (!commonRoot) return paths;

  const allShare = firstParts.every(
    (parts) => parts[0] === commonRoot && parts.length > 1,
  );
  if (!allShare) return paths;

  return firstParts.map((parts) => parts.slice(1).join("/"));
}

type UploadItem = {
  relativePath: string;
  buffer: Buffer;
};

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const label = String(formData.get("label") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const rawSlug = String(formData.get("slug") || "").trim();

    const width = toNumber(formData.get("width"), 100);
    const depth = toNumber(formData.get("depth"), 100);
    const height = toNumber(formData.get("height"), 100);

    if (!label || !category || !rawSlug) {
      return NextResponse.json(
        { error: "label, category, and slug are required" },
        { status: 400 },
      );
    }

    const slug = sanitizeSegment(rawSlug.toLowerCase());
    if (!slug) {
      return NextResponse.json(
        { error: "Invalid slug after sanitization" },
        { status: 400 },
      );
    }

    const uploadItems: UploadItem[] = [];

    const zipFileEntry = formData.get("zipFile");
    const zipFile = zipFileEntry instanceof File ? zipFileEntry : null;

    if (zipFile) {
      if (!zipFile.name.toLowerCase().endsWith(".zip")) {
        return NextResponse.json(
          { error: "zipFile must be a .zip archive" },
          { status: 400 },
        );
      }

      const zip = await JSZip.loadAsync(await zipFile.arrayBuffer());
      const fileEntries = Object.values(zip.files).filter(
        (entry) => !entry.dir,
      );

      if (fileEntries.length === 0) {
        return NextResponse.json(
          { error: "ZIP archive does not contain files" },
          { status: 400 },
        );
      }

      const sanitizedPaths = stripCommonRoot(
        fileEntries
          .map((entry) => sanitizeRelativePath(entry.name))
          .filter(Boolean),
      );

      for (let i = 0; i < fileEntries.length; i += 1) {
        const relativePath = sanitizedPaths[i];
        if (!relativePath) continue;
        const buffer = await fileEntries[i].async("nodebuffer");
        uploadItems.push({ relativePath, buffer });
      }
    } else {
      const files = formData
        .getAll("files")
        .filter((entry): entry is File => entry instanceof File);

      if (files.length === 0) {
        return NextResponse.json(
          { error: "Please attach a Polyhaven .zip file or model files" },
          { status: 400 },
        );
      }

      for (const file of files) {
        const relativePath = sanitizeRelativePath(file.name);
        if (!relativePath) continue;
        const buffer = Buffer.from(await file.arrayBuffer());
        uploadItems.push({ relativePath, buffer });
      }
    }

    if (uploadItems.length === 0) {
      return NextResponse.json(
        { error: "No valid files found for upload" },
        { status: 400 },
      );
    }

    let gltfRelativePath = "";

    for (const item of uploadItems) {
      const ext = getExt(item.relativePath);
      const contentType = MIME[ext] || "application/octet-stream";

      if (ext === ".gltf") {
        if (
          !gltfRelativePath ||
          item.relativePath.toLowerCase().endsWith("scene.gltf")
        ) {
          gltfRelativePath = item.relativePath;
        }
      }

      const key = `models/${slug}/${item.relativePath}`;

      await s3Client.send(
        new PutObjectCommand({
          Bucket: S3_BUCKET_NAME,
          Key: key,
          Body: item.buffer,
          ContentType: contentType,
        }),
      );
    }

    if (!gltfRelativePath) {
      return NextResponse.json(
        { error: "No .gltf file found in uploaded files" },
        { status: 400 },
      );
    }

    const bucketUrl = process.env.AWS_S3_BUCKET_URL;
    if (!bucketUrl) {
      return NextResponse.json(
        { error: "AWS_S3_BUCKET_URL is not configured" },
        { status: 500 },
      );
    }

    const modelPath = `https://${bucketUrl}/models/${slug}/${gltfRelativePath}`;

    await connectDB();

    const created = await Furniture.create({
      file: slug,
      label,
      category,
      width,
      depth,
      height,
      isAvailable: true,
      modelPath,
      textured: true,
    });

    return NextResponse.json(
      {
        furniture: created,
        uploadedFileCount: uploadItems.length,
        modelPath,
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Polyhaven upload error:", error);
    return NextResponse.json(
      { error: error?.message || "Polyhaven upload failed" },
      { status: 500 },
    );
  }
}
