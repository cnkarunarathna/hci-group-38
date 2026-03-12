# Enhance 3D Models — Refinement Approach

> **Storage strategy (updated)**: Polyhaven GLTF models are uploaded to **AWS S3** (`hci-group-38` bucket, `ap-southeast-1`). No model files are committed to the repository. The existing `lib/s3.ts` client and AWS credentials in `.env.local` are reused.

---

## 1. Current State Analysis

### What we have today

The project ships **~60 low-poly GLB models** from the KayKit furniture pack (e.g. `loungeSofa.glb`, `tableCoffee.glb`, `chairModernCushion.glb`). These are flat, cartoon-style meshes with no embedded textures. Every piece in the pack shares the same geometry style — blocky, toy-like, no surface detail.

### How the renderer currently handles materials

Both `Furniture3DItem.tsx` (editor) and `ReadOnlyFurniture3DItem.tsx` (marketplace/read-only preview) traverse every mesh in the loaded scene and **completely replace the original material** with a new `MeshStandardMaterial` built from `item.color`:

```ts
clonedScene.traverse((child) => {
  if (child instanceof THREE.Mesh) {
    child.material = isActive ? activeMaterial : material; // ← kills any baked texture
  }
});
```

`material` is created as:

```ts
new THREE.MeshStandardMaterial({
  color: item.color, // single flat hex, e.g. "#10b981"
  roughness: 0.3,
  metalness: 0.1,
});
```

**This means that even if a model ships with PBR textures (diffuse map, normal map, AO/roughness/metalness), they are discarded at render time.** The user-facing colour picker becomes the only visual property. All models on the canvas look like painted plastic regardless of what geometry they carry.

### Why this is a problem for realistic models

Polyhaven GLTF models carry:

| Texture slot     | Purpose                           |
| ---------------- | --------------------------------- |
| `_diff_Xk.jpg`   | Albedo / base colour map          |
| `_arm_Xk.jpg`    | Packed AO + Roughness + Metalness |
| `_nor_gl_Xk.jpg` | OpenGL-convention normal map      |

Overriding material with a plain hex colour destroys all three and renders a perfectly modelled sofa as a green blob.

---

## 2. Root Problems to Solve

| #   | Problem                                                              | Location                                             |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------- |
| P1  | Material override destroys PBR textures                              | `Furniture3DItem.tsx`, `ReadOnlyFurniture3DItem.tsx` |
| P2  | No `modelPath` or `textured` field in Furniture DB schema            | `models/Furniture.ts`, `scripts/seed.ts`             |
| P3  | `ModelBrowser` hardcodes `/models/${file}.glb` path                  | `components/editor/ModelBrowser.tsx`                 |
| P4  | Colour picker in Properties Panel is meaningless for textured models | `components/editor/PropertiesPanel.tsx`              |
| P5  | `FurnitureItem` store type has no `textured` flag                    | `store/useStore.ts`                                  |

---

## 3. Refinement Approach

### Guiding principles

- Models are downloaded from Polyhaven, then **uploaded to the existing AWS S3 bucket** using a helper script — no files are committed to git or stored in `public/`.
- Replace a **targeted subset** of the existing low-poly models with Polyhaven GLTF equivalents; low-poly GLBs remain for categories where no Polyhaven alternative is added yet.
- Each Polyhaven model has its own **unique baked PBR textures** — no shared colour property.
- Code changes are **additive and backward-compatible**: existing low-poly GLB models keep working exactly as before. The `textured` flag is the single toggle between the two code paths.
- The `modelPath` stored in the DB is the **full S3 HTTPS URL** to the `.gltf` entry-point file. Three.js resolves `.bin` and `textures/*.jpg` automatically as relative paths from that base URL — so all files must live under the same S3 key prefix.

### Why S3 instead of `public/`

|                    | Local `public/models/`                     | AWS S3                      |
| ------------------ | ------------------------------------------ | --------------------------- |
| Repo size          | +50 MB per 7 models (binary assets in git) | Zero repo growth            |
| Performance        | Served by Next.js dev server               | CDN-edge delivery           |
| Scalability        | Limited by disk / Vercel bundle size       | Unlimited                   |
| Team collaboration | Binary merge conflicts                     | Shared bucket, no conflicts |
| Access control     | None                                       | IAM + bucket policy         |

### At a glance

```
Download GLTF ZIP from polyhaven.com/models
        │
        ▼
Extract locally → run scripts/upload-polyhaven-model.ts {slug}
        │  (uploads {slug}.gltf + {slug}.bin + textures/* to S3)
        ▼
S3 key structure:
  models/{slug}/{slug}.gltf
  models/{slug}/{slug}.bin
  models/{slug}/textures/{slug}_diff_1k.jpg
  models/{slug}/textures/{slug}_arm_1k.jpg
  models/{slug}/textures/{slug}_nor_gl_1k.jpg
        │
        ▼
Add DB entry: modelPath = "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/models/{slug}/{slug}.gltf", textured: true
        │
        ▼
ModelBrowser reads modelPath from DB → passes to addFurniture()
        │
        ▼
Furniture3DItem sees textured: true → skips colour override → renders PBR
```

---

## 4. S3 Key Structure for Polyhaven Models

Each Polyhaven GLTF pack consists of a `.gltf` descriptor, a `.bin` binary buffer, and 3 texture JPEGs. All files are uploaded to the S3 bucket under a `models/{slug}/` prefix that mirrors what would have been the local folder layout. Three.js resolves the `.bin` and texture paths **relative to the `.gltf` URL**, so this structure is required.

```
S3 bucket: hci-group-38  (ap-southeast-1)
└── models/
    ├── sofa_03/
    │   ├── sofa_03.gltf                        ← modelPath in DB
    │   ├── sofa_03.bin
    │   └── textures/
    │       ├── sofa_03_diff_1k.jpg
    │       ├── sofa_03_arm_1k.jpg
    │       └── sofa_03_nor_gl_1k.jpg
    ├── wooden_chair_02/
    │   ├── wooden_chair_02.gltf
    │   ├── wooden_chair_02.bin
    │   └── textures/
    │       ├── wooden_chair_02_diff_1k.jpg
    │       ├── wooden_chair_02_arm_1k.jpg
    │       └── wooden_chair_02_nor_gl_1k.jpg
    ├── coffee_table_02/
    ├── wooden_table_02/
    ├── office_chair_02/
    ├── round_rug_001/
    └── dresser/
```

Full URL pattern for `modelPath`:

```
https://hci-group-38.s3.ap-southeast-1.amazonaws.com/models/{slug}/{slug}.gltf
```

> **Texture resolution**: Use **1K** GLTF when downloading from Polyhaven. 1K textures are ~500 KB each — fast to load over the internet and sufficient for a room visualiser.

---

## 5. Recommended Polyhaven Models

Browse **polyhaven.com/models** and filter by the _Furniture_ tag. Suggested starting set:

| Polyhaven slug    | Category | Real-world size (cm) | Notes                                      |
| ----------------- | -------- | -------------------- | ------------------------------------------ |
| `sofa_03`         | Sofas    | 210 × 90 × 85        | Fabric/velvet sofa, warm off-white texture |
| `wooden_chair_02` | Chairs   | 45 × 50 × 90         | Solid wood dining chair with grain texture |
| `office_chair_02` | Chairs   | 65 × 65 × 115        | Mesh back office chair                     |
| `coffee_table_02` | Tables   | 110 × 60 × 45        | Oak wood with hairpin metal legs           |
| `wooden_table_02` | Tables   | 160 × 85 × 75        | Solid oak dining table                     |
| `round_rug_001`   | Rugs     | 200 × 200 × 2        | Woven circular rug with geometric pattern  |
| `dresser`         | Storage  | 90 × 45 × 120        | Painted dresser with unique aged finish    |

> **Download steps** for each model:
>
> 1. Go to `polyhaven.com/models/{slug}`
> 2. Click **Download** → select format **GLTF** → resolution **1K**
> 3. Extract the downloaded ZIP to any local folder (e.g. `~/Downloads/{slug}/`)
> 4. Run `scripts/upload-polyhaven-model.ts {slug} ~/Downloads/{slug}` (see §6.7)

---

## 6. Code Changes Required

### 6.1 `models/Furniture.ts` — Add `modelPath` and `textured` fields

```ts
const FurnitureSchema = new mongoose.Schema(
  {
    file: { type: String, required: true },
    label: { type: String, required: true },
    category: { type: String, required: true },
    width: { type: Number, required: true },
    depth: { type: Number, required: true },
    height: { type: Number, required: true },
    isAvailable: { type: Boolean, default: true },
    modelPath: { type: String }, // ← NEW: full S3 HTTPS URL to .gltf
    textured: { type: Boolean, default: false }, // ← NEW: true = preserve PBR materials
  },
  { timestamps: true },
);
```

### 6.2 `store/useStore.ts` — Extend `FurnitureItem`

```ts
export interface FurnitureItem {
  id: string;
  type: string;
  modelPath?: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
  width: number;
  depth: number;
  height: number;
  shading: ShadingType;
  textured?: boolean; // ← NEW
}
```

### 6.3 `components/editor/ModelBrowser.tsx` — Read `modelPath` and `textured` from DB

Extend `ModelEntry` and fix `handleAdd` so it uses the DB `modelPath` when present:

```ts
interface ModelEntry {
  file: string;
  label: string;
  category: string;
  width: number;
  depth: number;
  height: number;
  isAvailable: boolean;
  modelPath?: string; // ← NEW: full S3 URL when textured
  textured?: boolean; // ← NEW
}

// In handleAdd():
const handleAdd = (m: ModelEntry) => {
  addFurniture({
    type: m.label,
    modelPath: m.modelPath ?? `/models/${m.file}.glb`, // ← S3 URL when set, else legacy local
    x: 150,
    y: 150,
    rotation: 0,
    scale: 1,
    color: CATEGORY_COLORS[m.category] ?? "#64748b",
    width: m.width,
    depth: m.depth,
    height: m.height,
    shading: "standard",
    textured: m.textured ?? false, // ← NEW
  });
};
```

### 6.4 `components/visualizer/Furniture3DItem.tsx` — Preserve PBR materials when `textured`

Replace the single `useEffect` that traverses and overrides materials:

```ts
useEffect(() => {
  if (item.textured) {
    // Preserve all original PBR materials; only tweak emissive for selection glow
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mat = child.material as THREE.MeshStandardMaterial;
        if (mat?.isMeshStandardMaterial) {
          mat.emissive.set(isActive ? "#1d4ed8" : "#000000");
          mat.emissiveIntensity = isActive ? 0.12 : 0;
        }
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return;
  }

  // Legacy path: apply flat item.color override for low-poly models
  clonedScene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.material = isActive ? activeMaterial : material;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}, [clonedScene, isActive, material, activeMaterial, item.textured]);
```

### 6.5 `components/visualizer/ReadOnlyFurniture3DItem.tsx` — Same treatment

```ts
React.useEffect(() => {
  if (item.textured) {
    clonedScene.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        // No material override — preserve baked PBR textures
      }
    });
    return;
  }
  // Legacy
  clonedScene.traverse((child: THREE.Object3D) => {
    if (child instanceof THREE.Mesh) {
      child.material = material;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}, [clonedScene, material, item.textured]);
```

### 6.6 `components/editor/PropertiesPanel.tsx` — Hide colour picker for textured models

Wrap the colour-picker field in a conditional so it only renders for non-textured items:

```tsx
{
  !item.textured && (
    <div className="space-y-1.5">
      <Label htmlFor="color" className="text-xs font-semibold text-slate-500">
        Colour
      </Label>
      <Input
        id="color"
        type="color"
        value={item.color}
        onChange={(e) => updateFurniture(item.id, { color: e.target.value })}
        className="h-9 w-full rounded-lg border-slate-200"
      />
    </div>
  );
}
{
  item.textured && (
    <p className="text-xs text-slate-400 italic col-span-2">
      This model uses baked textures — colour override is disabled.
    </p>
  );
}
```

### 6.7 `scripts/upload-polyhaven-model.ts` — NEW: upload a model folder to S3

Create this script. Run it once per model after extracting the Polyhaven ZIP locally. It uploads every file in the extracted folder (`.gltf`, `.bin`, all textures) to S3 under `models/{slug}/`, then prints the URL to paste into `seed.ts`.

```ts
// scripts/upload-polyhaven-model.ts
// Usage: npx ts-node -r tsconfig-paths/register scripts/upload-polyhaven-model.ts <slug> <local-folder>
// Example: npx ts-node -r tsconfig-paths/register scripts/upload-polyhaven-model.ts sofa_03 ~/Downloads/sofa_03

import fs from "fs";
import path from "path";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { s3Client, S3_BUCKET_NAME } from "@/lib/s3";

const MIME: Record<string, string> = {
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

async function uploadDir(localDir: string, s3Prefix: string) {
  const entries = fs.readdirSync(localDir, { withFileTypes: true });
  for (const entry of entries) {
    const localPath = path.join(localDir, entry.name);
    const s3Key = `${s3Prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      await uploadDir(localPath, s3Key);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      const contentType = MIME[ext] ?? "application/octet-stream";
      const body = fs.readFileSync(localPath);
      await s3Client.send(
        new PutObjectCommand({
          Bucket: S3_BUCKET_NAME,
          Key: s3Key,
          Body: body,
          ContentType: contentType,
        }),
      );
      console.log(`  ✓ uploaded s3://${S3_BUCKET_NAME}/${s3Key}`);
    }
  }
}

async function main() {
  const [slug, localFolder] = process.argv.slice(2);
  if (!slug || !localFolder) {
    console.error("Usage: upload-polyhaven-model.ts <slug> <local-folder>");
    process.exit(1);
  }

  const absFolder = path.resolve(localFolder);
  if (!fs.existsSync(absFolder)) {
    console.error(`Folder not found: ${absFolder}`);
    process.exit(1);
  }

  console.log(`Uploading '${slug}' from ${absFolder} …`);
  await uploadDir(absFolder, `models/${slug}`);

  const gltfUrl = `https://${process.env.AWS_S3_BUCKET_URL}/models/${slug}/${slug}.gltf`;
  console.log(`\nDone. modelPath to add to seed.ts:\n  "${gltfUrl}"`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
```

### 6.8 `scripts/seed.ts` — Add `modelPath` / `textured` to inline schema and Polyhaven entries

Add `modelPath` and `textured` to the inline `FurnitureSchema`, then append:

```ts
// ─── Polyhaven realistic models (stored on S3) ──────────────────────────
const S3 = "https://hci-group-38.s3.ap-southeast-1.amazonaws.com";

{
  file: "sofa_03",
  label: "Fabric Sofa",
  category: "Sofas",
  width: 210, depth: 90, height: 85,
  modelPath: `${S3}/models/sofa_03/sofa_03.gltf`,
  textured: true,
},
{
  file: "wooden_chair_02",
  label: "Wooden Dining Chair",
  category: "Chairs",
  width: 45, depth: 50, height: 90,
  modelPath: `${S3}/models/wooden_chair_02/wooden_chair_02.gltf`,
  textured: true,
},
{
  file: "coffee_table_02",
  label: "Oak Coffee Table",
  category: "Tables",
  width: 110, depth: 60, height: 45,
  modelPath: `${S3}/models/coffee_table_02/coffee_table_02.gltf`,
  textured: true,
},
{
  file: "wooden_table_02",
  label: "Oak Dining Table",
  category: "Tables",
  width: 160, depth: 85, height: 75,
  modelPath: `${S3}/models/wooden_table_02/wooden_table_02.gltf`,
  textured: true,
},
{
  file: "office_chair_02",
  label: "Office Chair",
  category: "Chairs",
  width: 65, depth: 65, height: 115,
  modelPath: `${S3}/models/office_chair_02/office_chair_02.gltf`,
  textured: true,
},
{
  file: "round_rug_001",
  label: "Geometric Round Rug",
  category: "Rugs",
  width: 200, depth: 200, height: 2,
  modelPath: `${S3}/models/round_rug_001/round_rug_001.gltf`,
  textured: true,
},
{
  file: "dresser",
  label: "Wooden Dresser",
  category: "Storage",
  width: 90, depth: 45, height: 120,
  modelPath: `${S3}/models/dresser/dresser.gltf`,
  textured: true,
},
```

---

## 7. Material Handling Strategy Summary

| Model type            | `textured` flag   | Renderer behaviour                                                    | Colour picker            |
| --------------------- | ----------------- | --------------------------------------------------------------------- | ------------------------ |
| Existing low-poly GLB | `false` (default) | Overrides all mesh materials with `item.color`                        | Visible, functional      |
| Polyhaven GLTF        | `true`            | Preserves all original PBR materials; only emissive tint on selection | Hidden — shows info note |

This means **both model types coexist on the same canvas** without conflict. A user can drag a coloured low-poly bookcase next to a PBR fabric sofa and both render correctly.

---

## 8. Lighting Considerations

Polyhaven PBR materials depend on environment lighting to look realistic. Ensure the `Visualizer` scene and the read-only canvas both include:

```tsx
// In Room3D.tsx or Visualizer.tsx
<ambientLight intensity={0.4} />
<directionalLight position={[5, 10, 5]} intensity={1.2} castShadow />
<Environment preset="apartment" />   {/* from @react-three/drei */}
```

The `Environment` component provides an HDR environment map that PBR roughness/metalness materials use for reflections. Without it, textured models will look flat even with correct PBR maps loaded.

---

## 9. Implementation Checklist

### Phase 1 — One-time S3 bucket configuration

- [ ] In AWS Console → S3 → `hci-group-38` → **Permissions** → **Block public access**: turn off "Block all public access"
- [ ] Add bucket policy to allow public `GetObject` on `models/*`:
  ```json
  {
    "Version": "2012-10-17",
    "Statement": [
      {
        "Sid": "PublicReadModels",
        "Effect": "Allow",
        "Principal": "*",
        "Action": "s3:GetObject",
        "Resource": "arn:aws:s3:::hci-group-38/models/*"
      }
    ]
  }
  ```
- [ ] Add CORS configuration so the browser can load textures from S3:
  ```json
  [
    {
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET"],
      "AllowedOrigins": [
        "http://localhost:3000",
        "https://<your-production-domain>"
      ],
      "ExposeHeaders": []
    }
  ]
  ```

### Phase 2 — Schema & code (no new assets needed yet)

- [ ] Add `modelPath` and `textured` fields to `models/Furniture.ts`
- [ ] Add `textured?: boolean` to `FurnitureItem` in `store/useStore.ts`
- [ ] Update `ModelBrowser.tsx` — extend `ModelEntry`, update `handleAdd`
- [ ] Update `Furniture3DItem.tsx` — add `textured` guard in material `useEffect`
- [ ] Update `ReadOnlyFurniture3DItem.tsx` — same `textured` guard
- [ ] Update `PropertiesPanel.tsx` — conditionally hide colour picker
- [ ] Add `modelPath` / `textured` to inline schema in `scripts/seed.ts`
- [ ] Create `scripts/upload-polyhaven-model.ts` (see §6.7)
- [ ] Add `Environment` preset to `Room3D.tsx` / `ReadOnlyRoom3D.tsx` if not already present

### Phase 3 — Download and upload models to S3

Repeat for each model in §5:

- [ ] Download GLTF at **1K** from `polyhaven.com/models/{slug}`
- [ ] Extract ZIP locally (e.g. `~/Downloads/{slug}/`)
- [ ] Run: `npx ts-node -r tsconfig-paths/register scripts/upload-polyhaven-model.ts {slug} ~/Downloads/{slug}`
- [ ] Confirm console output shows all files uploaded (`.gltf`, `.bin`, 3 × `.jpg`)
- [ ] Verify the `.gltf` URL is publicly accessible in a browser

### Phase 4 — Seed database

- [ ] Add the Polyhaven entries (with full S3 `modelPath`) to `MODELS` in `scripts/seed.ts`
- [ ] Run `npx ts-node -r tsconfig-paths/register scripts/seed.ts` to upsert entries
- [ ] Confirm new models appear in the ModelBrowser under their categories

### Phase 5 — QA

- [ ] Open the editor, drag a Polyhaven model onto the canvas — confirm PBR textures visible
- [ ] Select the item — confirm emissive blue-tint highlight (not flat colour override)
- [ ] Open Properties Panel — confirm colour picker hidden, info note shown
- [ ] Open a saved design in marketplace read-only view — confirm textures render
- [ ] Confirm existing low-poly GLB models still accept colour overrides normally
- [ ] Test on a slow connection — confirm textures load without crashing canvas

---

## 10. Important Notes

- **License**: All Polyhaven assets are licensed under **CC0** (public domain). No attribution required.
- **File sizes**: A 1K GLTF pack is typically **3–8 MB** per model. These are stored on S3, not in git — no repo bloat.
- **Do not rename files**: The `.gltf` JSON references`.bin` and texture files by exact relative path. The upload script preserves all filenames. Renaming any file after upload breaks the Three.js loader.
- **GLTF vs GLB**: Polyhaven distributes GLTF (separate files) not GLB (single binary). `useGLTF` from `@react-three/drei` handles both formats identically — no loader code change needed.
- **CORS is mandatory**: Three.js fetches `.bin` and texture files directly from the browser using the GLTF base URL. Without the S3 CORS policy (§9 Phase 1), every texture fetch will be blocked by the browser with a CORS error.
- **Public read is required**: The `modelPath` URL is loaded directly by Three.js in the browser — it cannot use signed URLs or server-proxied requests. The bucket policy must allow public `GetObject` for `models/*`.
- **Existing upload API**: `app/api/furniture/upload/route.ts` currently only accepts `.glb` and is used by the admin dashboard for the old low-poly workflow. It does not need to change — Polyhaven models are uploaded via the `scripts/upload-polyhaven-model.ts` script, not the admin dashboard.
- **Fallback**: If a Polyhaven model fails to load (e.g. missing `.bin` or a CORS error), the existing fallback-aware loader hook redirects to a legacy GLB — so the canvas never crashes.
