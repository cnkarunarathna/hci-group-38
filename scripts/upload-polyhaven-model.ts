/**
 * Upload a locally-extracted Polyhaven GLTF model to S3.
 *
 * Usage:
 *   npx ts-node -r tsconfig-paths/register scripts/upload-polyhaven-model.ts <slug> <local-folder>
 *
 * Example:
 *   npx ts-node -r tsconfig-paths/register scripts/upload-polyhaven-model.ts sofa_03 ~/Downloads/sofa_03
 *
 * The script uploads every file under <local-folder> to:
 *   s3://<bucket>/models/<slug>/
 * preserving subdirectory structure (e.g. textures/).
 *
 * On success it prints the modelPath URL to paste into scripts/seed.ts.
 */

import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// Load .env.local before reading any env vars
dotenv.config({ path: ".env.local" });

// ── Validate env vars ──────────────────────────────────────────────────────
const {
  AWS_S3_BUCKET_NAME,
  AWS_REGION,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  AWS_S3_BUCKET_URL,
} = process.env;

if (
  !AWS_S3_BUCKET_NAME ||
  !AWS_REGION ||
  !AWS_ACCESS_KEY_ID ||
  !AWS_SECRET_ACCESS_KEY ||
  !AWS_S3_BUCKET_URL
) {
  console.error(
    "Missing one or more AWS env vars. Check your .env.local:\n" +
      "  AWS_S3_BUCKET_NAME, AWS_REGION, AWS_ACCESS_KEY_ID,\n" +
      "  AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET_URL",
  );
  process.exit(1);
}

// ── S3 client (inline — avoids lib/s3.ts throwing before dotenv runs) ────
const s3 = new S3Client({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
  },
});

// ── MIME types ─────────────────────────────────────────────────────────────
const MIME: Record<string, string> = {
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ktx2": "image/ktx2",
};

// ── Recursive upload ───────────────────────────────────────────────────────
async function uploadDir(localDir: string, s3Prefix: string): Promise<number> {
  const entries = fs.readdirSync(localDir, { withFileTypes: true });
  let count = 0;

  for (const entry of entries) {
    const localPath = path.join(localDir, entry.name);
    const s3Key = `${s3Prefix}/${entry.name}`;

    if (entry.isDirectory()) {
      count += await uploadDir(localPath, s3Key);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      const contentType = MIME[ext] ?? "application/octet-stream";
      const body = fs.readFileSync(localPath);

      await s3.send(
        new PutObjectCommand({
          Bucket: AWS_S3_BUCKET_NAME,
          Key: s3Key,
          Body: body,
          ContentType: contentType,
        }),
      );

      console.log(`  ✓  ${s3Key}  (${(body.length / 1024).toFixed(1)} KB)`);
      count++;
    }
  }

  return count;
}

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
  const [slug, localFolder] = process.argv.slice(2);

  if (!slug || !localFolder) {
    console.error(
      "Usage: upload-polyhaven-model.ts <slug> <local-folder>\n" +
        "Example: upload-polyhaven-model.ts sofa_03 ~/Downloads/sofa_03",
    );
    process.exit(1);
  }

  const absFolder = path.resolve(
    localFolder.replace(/^~/, process.env.HOME ?? ""),
  );

  if (!fs.existsSync(absFolder)) {
    console.error(`Folder not found: ${absFolder}`);
    process.exit(1);
  }

  // Find the .gltf entry-point — prefer {slug}.gltf, fall back to any .gltf in the folder
  let gltfFilename = `${slug}.gltf`;
  if (!fs.existsSync(path.join(absFolder, gltfFilename))) {
    const found = fs
      .readdirSync(absFolder)
      .find((f) => f.toLowerCase().endsWith(".gltf"));
    if (!found) {
      console.error(
        `No .gltf file found in: ${absFolder}\n` +
          `Make sure the extracted ZIP contains a .gltf file at its root.`,
      );
      process.exit(1);
    }
    gltfFilename = found;
    console.log(`  ℹ  Using entry-point: ${gltfFilename}`);
  }

  const s3Prefix = `models/${slug}`;
  console.log(
    `\nUploading '${slug}' → s3://${AWS_S3_BUCKET_NAME}/${s3Prefix}/\n`,
  );

  const count = await uploadDir(absFolder, s3Prefix);

  const modelPath = `https://${AWS_S3_BUCKET_URL}/models/${slug}/${gltfFilename}`;

  console.log(`\n✅  Done — ${count} file(s) uploaded.`);
  console.log(`\nAdd this entry to scripts/seed.ts MODELS array:\n`);
  console.log(`  {`);
  console.log(`    file: "${slug}",`);
  console.log(`    label: "<Human Label>",`);
  console.log(`    category: "<Category>",`);
  console.log(`    width: <w>, depth: <d>, height: <h>,`);
  console.log(`    modelPath: "${modelPath}",`);
  console.log(`    textured: true,`);
  console.log(`  },`);
}

main().catch((err) => {
  console.error("\n❌  Upload failed:", err.message ?? err);
  process.exit(1);
});
