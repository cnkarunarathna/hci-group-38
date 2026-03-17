"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useStore, FurnitureItem, RoomNode } from "@/store/useStore";
import {
  Search,
  Plus,
  Loader2,
  Eye,
  X,
  ArrowUpDown,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { isItemWithinRoom } from "@/lib/floorplan";
import { toProxiedUrl } from "@/utils";

interface ModelEntry {
  file: string; // filename without extension
  label: string; // human-readable label
  category: string;
  width: number;
  depth: number;
  height: number;
  isAvailable: boolean;
  modelPath?: string; // full S3 URL when textured
  textured?: boolean;
}

type SortField = "recommended" | "name" | "footprint" | "height";
type SortDirection = "asc" | "desc";

const CATEGORY_ORDER = [
  "Beds",
  "Sofas",
  "Chairs",
  "Tables",
  "Desks",
  "Storage",
  "Kitchen",
  "Rugs",
  "Doors",
  "Stairs",
  "Benches",
];

const CATEGORY_COLORS: Record<string, string> = {
  Beds: "#8b5cf6",
  Sofas: "#10b981",
  Chairs: "#3b82f6",
  Tables: "#f59e0b",
  Desks: "#ef4444",
  Storage: "#6366f1",
  Kitchen: "#f97316",
  Rugs: "#0ea5e9",
  Doors: "#84cc16",
  Stairs: "#ec4899",
  Benches: "#14b8a6",
};

const MODEL_FILE_RE = /\.(gltf|glb)$/i;

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function getModelCandidates(model: ModelEntry): string[] {
  const candidates: string[] = [];

  if (model.modelPath) {
    candidates.push(toProxiedUrl(model.modelPath));
  }

  const rawFile = model.file.trim().replace(/^\/+/, "");
  if (!rawFile) {
    return unique(candidates);
  }

  const normalizedFile = rawFile.replace(/^3d-models\//, "");
  const baseName = normalizedFile.replace(MODEL_FILE_RE, "");
  const leafName = baseName.split("/").pop() || baseName;
  const hasExtension = MODEL_FILE_RE.test(normalizedFile);
  const isTextured = model.textured === true;

  // Most low-poly assets are shipped as /public/models/*.glb.
  // Prefer that path first to avoid noisy 404 probes in dev terminal logs.
  candidates.push(`/models/${baseName}.glb`);

  if (hasExtension) {
    candidates.push(`/models/${normalizedFile}`);
  } else {
    candidates.push(`/models/${baseName}.gltf`);
  }

  // Only try local-models paths after /models fallbacks.
  // Prioritize these for textured/custom assets where folder layout is common.
  if (isTextured || !model.modelPath) {
    if (hasExtension) {
      candidates.push(`/api/local-models/${normalizedFile}`);
    }
    candidates.push(`/api/local-models/${baseName}/scene.gltf`);
    candidates.push(`/api/local-models/${baseName}/${leafName}.gltf`);
    candidates.push(`/api/local-models/${baseName}.gltf`);
    candidates.push(`/api/local-models/${baseName}.glb`);
  }

  return unique(candidates);
}

function getPreferredModelPath(model: ModelEntry): string {
  return getModelCandidates(model)[0] ?? "/models/tableCoffee.glb";
}

async function canLoadModel(candidate: string): Promise<boolean> {
  try {
    const headResponse = await fetch(candidate, { method: "HEAD" });
    if (headResponse.ok) {
      return true;
    }
    if (headResponse.status !== 405 && headResponse.status !== 501) {
      return false;
    }
  } catch {
    // Fall back to GET for routes that don't support HEAD.
  }

  try {
    const getResponse = await fetch(candidate, { method: "GET" });
    return getResponse.ok;
  } catch {
    return false;
  }
}

function useResolvedModel(model: ModelEntry | null) {
  const candidates = useMemo(
    () => (model ? getModelCandidates(model) : []),
    [model],
  );
  const [state, setState] = useState<{
    status: "idle" | "loading" | "ready" | "error";
    url?: string;
  }>({ status: "idle" });

  useEffect(() => {
    let cancelled = false;

    if (!model) {
      setState({ status: "idle" });
      return;
    }

    const resolve = async () => {
      setState({ status: "loading" });

      for (const candidate of candidates) {
        if (await canLoadModel(candidate)) {
          if (!cancelled) {
            setState({ status: "ready", url: candidate });
          }
          return;
        }
      }

      if (!cancelled) {
        setState({ status: "error" });
      }
    };

    void resolve();

    return () => {
      cancelled = true;
    };
  }, [candidates, model]);

  return state;
}

function HoverPreviewScene({
  model,
  modelUrl,
}: {
  model: ModelEntry;
  modelUrl: string;
}) {
  const { scene } = useGLTF(modelUrl);
  const clonedScene = useMemo(() => scene.clone(), [scene]);

  const scaleVector = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    if (size.x === 0 || size.y === 0 || size.z === 0) {
      return [1, 1, 1] as [number, number, number];
    }
    const maxDimension = Math.max(size.x, size.y, size.z);
    const scale = 1.6 / maxDimension;
    return [scale, scale, scale] as [number, number, number];
  }, [scene]);

  const center = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    return box.getCenter(new THREE.Vector3());
  }, [scene]);

  useMemo(() => {
    if (model.textured) {
      clonedScene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      return;
    }

    const material = new THREE.MeshStandardMaterial({
      color: CATEGORY_COLORS[model.category] ?? "#94a3b8",
      roughness: 0.45,
      metalness: 0.08,
    });

    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = material;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [clonedScene, model.category, model.textured]);

  return (
    <primitive
      object={clonedScene}
      scale={scaleVector}
      position={[
        -center.x * scaleVector[0],
        -center.y * scaleVector[1] + 0.05,
        -center.z * scaleVector[2],
      ]}
    />
  );
}

function ModelHoverPreview({ model }: { model: ModelEntry }) {
  const resolvedModel = useResolvedModel(model);

  return (
    <div className="rounded-2xl border border-slate-700/80 bg-slate-950/95 overflow-hidden shadow-2xl shadow-slate-900/40 backdrop-blur-sm ring-1 ring-white/5">
      <div className="h-32 relative">
        {resolvedModel.status === "ready" && resolvedModel.url ? (
          <Canvas
            camera={{ position: [0, 1.1, 3], fov: 38 }}
            gl={{ antialias: true }}
            className="pointer-events-none"
          >
            <color attach="background" args={["#020617"]} />
            <ambientLight intensity={0.65} />
            <directionalLight
              position={[3, 5, 3]}
              intensity={1.35}
              castShadow
            />
            <React.Suspense fallback={null}>
              <HoverPreviewScene model={model} modelUrl={resolvedModel.url} />
              <ContactShadows
                position={[0, -0.8, 0]}
                opacity={0.45}
                scale={3.5}
                blur={2}
              />
              <Environment preset="city" />
            </React.Suspense>
          </Canvas>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-400">
            {resolvedModel.status === "loading" ? (
              <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
            ) : (
              <span className="text-xs font-medium uppercase tracking-wider">
                Preview unavailable
              </span>
            )}
          </div>
        )}

        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-900/75 border border-slate-700 text-[10px] font-semibold text-slate-200 backdrop-blur-sm">
          {model.width} × {model.depth} × {model.height} cm
        </div>
      </div>

      <div className="px-3 py-2.5 border-t border-slate-800 bg-slate-950/90">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-sm shrink-0"
            style={{
              backgroundColor: model.textured
                ? "#7c3aed"
                : (CATEGORY_COLORS[model.category] ?? "#64748b"),
            }}
          />
          <span className="text-sm font-medium text-slate-100 truncate">
            {model.label}
          </span>
        </div>
        <div className="mt-1 text-[11px] uppercase tracking-wide text-slate-400">
          {model.category}
        </div>
      </div>
    </div>
  );
}

// Finds the first grid position in the room where the new item doesn't overlap existing items.
function findFreePosition(
  newItem: { width: number; depth: number; scale: number },
  existing: FurnitureItem[],
  room: RoomNode,
): { x: number; y: number } {
  const hw = (newItem.width * newItem.scale) / 2;
  const hd = (newItem.depth * newItem.scale) / 2;
  const padding = 20;
  const step = Math.max(newItem.width, newItem.depth) * newItem.scale + padding;
  const roomW = room.width;
  const roomH = room.length;

  const overlaps = (cx: number, cy: number): boolean => {
    for (const item of existing) {
      const eHw = (item.width * item.scale) / 2;
      const eHd = (item.depth * item.scale) / 2;
      if (
        Math.abs(cx - item.x) < hw + eHw + padding &&
        Math.abs(cy - item.y) < hd + eHd + padding
      ) {
        return true;
      }
    }
    return false;
  };

  for (let cy = room.y + hd + padding; cy < room.y + roomH - hd; cy += step) {
    for (let cx = room.x + hw + padding; cx < room.x + roomW - hw; cx += step) {
      const candidate = {
        id: "candidate",
        ...newItem,
        x: cx,
        y: cy,
        rotation: 0,
        color: "#ffffff",
        type: "candidate",
        height: 0,
        shading: "standard" as const,
      };

      if (!overlaps(cx, cy) && isItemWithinRoom(candidate, room))
        return { x: cx, y: cy };
    }
  }

  // Fallback: place near centre if room is completely packed
  return {
    x: room.x + Math.min(roomW / 2, roomW - hw - padding),
    y: room.y + Math.min(roomH / 2, roomH - hd - padding),
  };
}

export const ModelBrowser = () => {
  const { addFurniture, furnitureLayout, rooms, activeRoomId } = useStore();
  const [search, setSearch] = useState("");
  const [models, setModels] = useState<ModelEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewModel, setPreviewModel] = useState<ModelEntry | null>(null);
  const [sortField, setSortField] = useState<SortField>("recommended");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [texturedOnly, setTexturedOnly] = useState(false);

  useEffect(() => {
    async function fetchModels() {
      try {
        const res = await fetch("/api/furniture?available=true");
        if (res.ok) {
          const data = await res.json();
          setModels(data);
        }
      } catch (error) {
        console.error("Failed to load models:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchModels();
  }, []);

  const categories = useMemo(() => {
    const seen = new Set(models.map((model) => model.category));
    return [
      ...CATEGORY_ORDER.filter((category) => seen.has(category)),
      ...[...seen]
        .filter((category) => !CATEGORY_ORDER.includes(category))
        .sort(),
    ];
  }, [models]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return models.filter((m) => {
      if (
        q &&
        !(
          m.label.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
        )
      ) {
        return false;
      }

      if (selectedCategory !== "all" && m.category !== selectedCategory) {
        return false;
      }

      if (texturedOnly && !m.textured) {
        return false;
      }

      return true;
    });
  }, [search, models, selectedCategory, texturedOnly]);

  const compareModels = (a: ModelEntry, b: ModelEntry) => {
    let result = 0;

    if (sortField === "recommended") {
      if (a.textured && !b.textured) result = -1;
      if (!a.textured && b.textured) result = 1;
      if (result === 0) result = a.label.localeCompare(b.label);
    }

    if (sortField === "name") {
      result = a.label.localeCompare(b.label);
    }

    if (sortField === "footprint") {
      result = a.width * a.depth - b.width * b.depth;
    }

    if (sortField === "height") {
      result = a.height - b.height;
    }

    if (result === 0) {
      result = a.label.localeCompare(b.label);
    }

    return sortDirection === "asc" ? result : -result;
  };

  // Group by category, preserving CATEGORY_ORDER
  const grouped = useMemo(() => {
    const map: Record<string, ModelEntry[]> = {};
    filtered.forEach((m) => {
      if (!map[m.category]) map[m.category] = [];
      map[m.category].push(m);
    });
    const keys = [
      ...CATEGORY_ORDER.filter((c) => map[c]),
      ...Object.keys(map).filter((c) => !CATEGORY_ORDER.includes(c)),
    ];
    return keys.map((cat) => ({
      cat,
      items: map[cat].sort(compareModels),
    }));
  }, [filtered, sortDirection, sortField]);

  const handleAdd = (m: ModelEntry) => {
    const newItem = {
      type: m.label,
      modelPath: getPreferredModelPath(m),
      rotation: 0,
      scale: 1,
      color: m.textured
        ? "#ffffff"
        : (CATEGORY_COLORS[m.category] ?? "#64748b"),
      width: m.width,
      depth: m.depth,
      height: m.height,
      shading: "standard" as const,
      textured: m.textured ?? false,
    };

    const targetRoom =
      rooms.find((room) => room.id === activeRoomId) ?? rooms[0];
    if (!targetRoom) {
      return;
    }

    const { x, y } = findFreePosition(newItem, furnitureLayout, targetRoom);
    addFurniture({ ...newItem, x, y });
  };

  return (
    <div className="flex flex-col h-full bg-linear-to-b from-slate-100 via-slate-50 to-white relative">
      <div className="p-3 border-b border-slate-200/90 bg-white/95 backdrop-blur sticky top-0 z-10 space-y-2.5">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by model name or category"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-9 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
          />
          {search && (
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-200/70 flex items-center justify-center"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="relative">
            <SlidersHorizontal className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="w-full appearance-none bg-slate-100 border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Sort models by"
            >
              <option value="recommended">Recommended</option>
              <option value="name">Name</option>
              <option value="footprint">Footprint size</option>
              <option value="height">Height</option>
            </select>
          </label>

          <label className="relative">
            <ArrowUpDown className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            <select
              value={sortDirection}
              onChange={(e) =>
                setSortDirection(e.target.value as SortDirection)
              }
              className="w-full appearance-none bg-slate-100 border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Sort direction"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={`h-7 px-2 text-xs border ${
              selectedCategory === "all"
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-white text-slate-600 hover:text-slate-800"
            }`}
            onClick={() => setSelectedCategory("all")}
          >
            All
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={`h-7 px-2 text-xs border ${
              texturedOnly
                ? "border-violet-200 bg-violet-50 text-violet-700"
                : "border-slate-200 bg-white text-slate-600 hover:text-slate-800"
            }`}
            onClick={() => setTexturedOnly((value) => !value)}
          >
            Textured only
          </Button>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-7 bg-white border border-slate-200 rounded-md px-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <span className="ml-auto text-[11px] font-semibold text-slate-500 px-2 py-1 rounded-md bg-slate-100 border border-slate-200">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* Model list */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-48 space-y-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <span className="text-sm font-medium">Loading models...</span>
          </div>
        ) : (
          <>
            {grouped.length === 0 && (
              <p className="text-center text-sm text-slate-400 mt-8">
                No models found
              </p>
            )}
            {grouped.map(({ cat, items }) => (
              <div key={cat}>
                {/* Category header */}
                <div className="flex items-center gap-2 px-1 mb-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: CATEGORY_COLORS[cat] ?? "#64748b",
                    }}
                  />
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {cat}
                  </span>
                  <span className="text-xs text-slate-400 ml-auto">
                    {items.length}
                  </span>
                </div>

                {/* Model cards */}
                <div className="space-y-1">
                  {items.map((m) => (
                    <div
                      key={m.file}
                      className="bg-white/95 border border-slate-200 rounded-lg px-3 py-2.5 hover:border-blue-300 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-sm shrink-0"
                              style={{
                                backgroundColor: m.textured
                                  ? "#7c3aed"
                                  : (CATEGORY_COLORS[m.category] ?? "#64748b"),
                              }}
                            />
                            <span className="text-sm font-medium text-slate-800 truncate">
                              {m.label}
                            </span>
                          </div>

                          <div className="mt-1 text-[11px] text-slate-500">
                            {m.width} x {m.depth} x {m.height} cm
                          </div>

                          <div className="mt-1.5 flex items-center gap-1.5">
                            <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                              {m.category}
                            </span>

                            <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-700 border border-cyan-200">
                              {Math.round((m.width * m.depth) / 100)} dm2
                            </span>

                            <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                              H {m.height} cm
                            </span>
                          </div>

                          {m.textured && (
                            <span className="inline-flex mt-1.5 shrink-0 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-violet-100 text-violet-600 border border-violet-200">
                              PBR
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-violet-600 hover:bg-violet-50"
                            onClick={() => setPreviewModel(m)}
                            title={`Preview ${m.label}`}
                            aria-label={`Preview ${m.label}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {/* Add button */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                            onClick={() => handleAdd(m)}
                            title={`Add ${m.label} to room`}
                            aria-label={`Add ${m.label} to room`}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {previewModel && (
        <div
          className="absolute inset-0 z-20 bg-slate-900/20 backdrop-blur-[1px] p-2 sm:p-3 flex items-start justify-center sm:justify-end overflow-y-auto"
          onClick={() => setPreviewModel(null)}
        >
          <div
            className="relative w-full max-w-88 mt-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-2 right-2 z-10 h-6 w-6 rounded-full bg-slate-900/90 text-white border border-slate-700 hover:bg-slate-800 flex items-center justify-center"
              onClick={() => setPreviewModel(null)}
              aria-label="Close preview"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <ModelHoverPreview model={previewModel} />
          </div>
        </div>
      )}
    </div>
  );
};
