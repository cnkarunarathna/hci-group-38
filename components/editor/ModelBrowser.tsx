"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useStore, FurnitureItem, RoomNode } from "@/store/useStore";
import { Search, Plus, Loader2, Eye, X } from "lucide-react";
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

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return models;
    return models.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q),
    );
  }, [search, models]);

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
      items: map[cat].sort((a, b) => {
        // Polyhaven PBR models first, then alphabetical
        if (a.textured && !b.textured) return -1;
        if (!a.textured && b.textured) return 1;
        return a.label.localeCompare(b.label);
      }),
    }));
  }, [filtered]);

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
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Search */}
      <div className="p-3 border-b border-slate-200 bg-white sticky top-0 z-10">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search models…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-slate-100 border border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Model list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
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
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 hover:border-blue-300 hover:shadow-sm transition-all group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        {/* Color dot + name + PBR badge */}
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{
                              backgroundColor: m.textured
                                ? "#7c3aed"
                                : (CATEGORY_COLORS[m.category] ?? "#64748b"),
                            }}
                          />
                          <span className="text-sm text-slate-700 truncate">
                            {m.label}
                          </span>
                          {m.textured && (
                            <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-violet-100 text-violet-600 border border-violet-200">
                              PBR
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-400 hover:text-violet-600 hover:bg-violet-50"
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
                            className="h-7 w-7 text-slate-400 hover:text-blue-600 hover:bg-blue-50"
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
            className="relative w-full max-w-[22rem] mt-1"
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
