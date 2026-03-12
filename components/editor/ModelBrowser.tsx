"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useStore, FurnitureItem, RoomNode } from "@/store/useStore";
import { Search, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isItemWithinRoom } from "@/lib/floorplan";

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
      modelPath: m.modelPath ?? `/models/${m.file}.glb`,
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
    <div className="flex flex-col h-full bg-slate-50">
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
                      className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 hover:border-blue-300 hover:shadow-sm transition-all group"
                    >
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

                      {/* Add button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50 opacity-0 group-hover:opacity-100 transition-all transform group-hover:scale-110"
                        onClick={() => handleAdd(m)}
                        title={`Add ${m.label} to room`}
                        aria-label={`Add ${m.label} to room`}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};
