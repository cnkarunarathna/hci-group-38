# Enhance 3D Models — Refinement Approach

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

- Models are **manually placed** in `/public/models/{slug}/` — no S3 upload, no admin dashboard flow.
- Replace a **targeted subset** of the existing low-poly models with Polyhaven GLTF equivalents; low-poly models remain for categories where no Polyhaven alternative is added yet.
- Each Polyhaven model has its own **unique baked textures** — no shared colour property.
- Code changes are **additive and backward-compatible**: existing low-poly GLB models keep working exactly as before. The `textured` flag is the single toggle between the two code paths.

### At a glance

```
Download GLTF from polyhaven.com/models
        │
        ▼
public/models/{slug}/{slug}.gltf + .bin + textures/
        │
        ▼
Add DB entry with modelPath & textured: true  (seed.ts)
        │
        ▼
ModelBrowser reads modelPath from DB → passes to addFurniture()
        │
        ▼
Furniture3DItem sees textured: true → skips colour override → renders PBR
```

---

## 4. File Structure for Polyhaven Models

Each downloaded GLTF pack extracts to a self-contained folder. Place it directly under `public/models/`:

```
public/
└── models/
    ├── loungeSofa.glb          ← existing low-poly (unchanged)
    ├── tableCoffee.glb         ← existing low-poly (unchanged)
    │   ...
    ├── sofa_03/                ← NEW: Polyhaven realistic sofa
    │   ├── sofa_03.gltf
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
    └── round_rug_001/
```

> **Texture resolution**: Use **1K** for performance in the browser. The GLTF file references textures with relative paths (`textures/sofa_03_diff_1k.jpg`) so as long as the folder structure is preserved the Three.js GLTF loader resolves them automatically from `/public`.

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
> 3. Extract the downloaded ZIP into `public/models/{slug}/`
> 4. Confirm the folder contains `{slug}.gltf`, `{slug}.bin`, and a `textures/` sub-folder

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
    modelPath: { type: String }, // ← NEW: explicit GLTF path if not legacy .glb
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
  modelPath?: string; // ← NEW
  textured?: boolean; // ← NEW
}

// In handleAdd():
const handleAdd = (m: ModelEntry) => {
  addFurniture({
    type: m.label,
    modelPath: m.modelPath ?? `/models/${m.file}.glb`, // ← use DB path if set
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

Apply the identical `item.textured` guard in the `React.useEffect` that currently unconditionally overrides all mesh materials.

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

### 6.7 `scripts/seed.ts` — Add new schema fields and Polyhaven model entries

Add `modelPath` and `textured` to the inline `FurnitureSchema` in seed.ts, then append entries like:

```ts
// ─── Polyhaven realistic models ────────────────────────────────────────
{
  file: "sofa_03",
  label: "Fabric Sofa",
  category: "Sofas",
  width: 210, depth: 90, height: 85,
  modelPath: "/models/sofa_03/sofa_03.gltf",
  textured: true,
},
{
  file: "wooden_chair_02",
  label: "Wooden Dining Chair",
  category: "Chairs",
  width: 45, depth: 50, height: 90,
  modelPath: "/models/wooden_chair_02/wooden_chair_02.gltf",
  textured: true,
},
{
  file: "coffee_table_02",
  label: "Oak Coffee Table",
  category: "Tables",
  width: 110, depth: 60, height: 45,
  modelPath: "/models/coffee_table_02/coffee_table_02.gltf",
  textured: true,
},
{
  file: "wooden_table_02",
  label: "Oak Dining Table",
  category: "Tables",
  width: 160, depth: 85, height: 75,
  modelPath: "/models/wooden_table_02/wooden_table_02.gltf",
  textured: true,
},
{
  file: "office_chair_02",
  label: "Office Chair",
  category: "Chairs",
  width: 65, depth: 65, height: 115,
  modelPath: "/models/office_chair_02/office_chair_02.gltf",
  textured: true,
},
{
  file: "round_rug_001",
  label: "Geometric Round Rug",
  category: "Rugs",
  width: 200, depth: 200, height: 2,
  modelPath: "/models/round_rug_001/round_rug_001.gltf",
  textured: true,
},
{
  file: "dresser",
  label: "Wooden Dresser",
  category: "Storage",
  width: 90, depth: 45, height: 120,
  modelPath: "/models/dresser/dresser.gltf",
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

### Phase 1 — Schema & code (no new assets needed)

- [ ] Add `modelPath` and `textured` fields to `models/Furniture.ts`
- [ ] Add `textured?: boolean` to `FurnitureItem` in `store/useStore.ts`
- [ ] Update `ModelBrowser.tsx` — extend `ModelEntry`, update `handleAdd`
- [ ] Update `Furniture3DItem.tsx` — add `textured` guard in material `useEffect`
- [ ] Update `ReadOnlyFurniture3DItem.tsx` — same `textured` guard
- [ ] Update `PropertiesPanel.tsx` — conditionally hide colour picker
- [ ] Add `modelPath` / `textured` to inline schema in `scripts/seed.ts`
- [ ] Add `Environment` preset to `Room3D.tsx` / `ReadOnlyRoom3D.tsx` if not already present

### Phase 2 — Download and place models

- [ ] Download each Polyhaven model as **GLTF at 1K**
- [ ] Extract into `public/models/{slug}/` preserving the `textures/` sub-folder
- [ ] Verify `{slug}.gltf`, `{slug}.bin`, and all texture files are present

### Phase 3 — Seed database

- [ ] Add the Polyhaven entries to the `MODELS` array in `scripts/seed.ts`
- [ ] Run `npx ts-node -r tsconfig-paths/register scripts/seed.ts` to upsert entries
- [ ] Confirm new models appear in the ModelBrowser under their categories

### Phase 4 — QA

- [ ] Open a design in the editor, drag a Polyhaven model onto the canvas — confirm PBR textures are visible
- [ ] Select the item — confirm emissive blue-tint highlight (not colour override)
- [ ] Open the Properties Panel — confirm colour picker is hidden, info note is shown
- [ ] Open a saved design in the marketplace read-only view — confirm textures render correctly
- [ ] Confirm existing low-poly GLB models still accept colour overrides normally

---

## 10. Important Notes

- **License**: All Polyhaven assets are licensed under **CC0** (public domain). No attribution required.
- **File sizes**: A 1K GLTF pack (GLTF + BIN + 3 JPG textures) is typically **3–8 MB** per model. With seven models that is ~50 MB added to the repository/`public/` folder — acceptable for a coursework project.
- **No `.bin` inside the GLTF JSON**: When placing files, do not rename any files. The `.gltf` JSON references the `.bin` and texture files by exact relative path. Renaming breaks the loader.
- **GLTF vs GLB**: Polyhaven distributes GLTF (separate files) not GLB (single binary). `useGLTF` from `@react-three/drei` handles both formats identically — no code change needed for the loader itself.
- **Fallback**: If a Polyhaven model fails to load (missing `.bin` or texture), the existing fallback-aware loader hook already redirects to a legacy GLB — so the canvas never crashes.
