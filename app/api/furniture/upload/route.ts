import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3Client, S3_BUCKET_NAME } from "@/lib/s3";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".glb")) {
      return NextResponse.json(
        { error: "Only .glb files are accepted" },
        { status: 400 },
      );
    }

    // Build a unique key  →  models/1710123456789-chairModern.glb
    const sanitized = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/\.glb$/i, "");
    const key = `models/${Date.now()}-${sanitized}.glb`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    await s3Client.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: "model/gltf-binary",
      }),
    );

    const url = `https://${process.env.AWS_S3_BUCKET_URL}/${key}`;

    return NextResponse.json({ url, key }, { status: 201 });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error.message || "Upload failed" },
      { status: 500 },
    );
  }
}
