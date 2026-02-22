"use client";

import React, { useState, useMemo } from "react";
import { useStore } from "@/store/useStore";
import { Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------------------
// All 61 models from public/models, grouped by category
// ---------------------------------------------------------------------------
interface ModelEntry {
  file: string; // filename without extension
  label: string; // human-readable label
  category: string;
  width: number;
  depth: number;
  height: number;
}

const MODELS: ModelEntry[] = [
  // Beds
  {
    file: "bedBunk",
    label: "Bunk Bed",
    category: "Beds",
    width: 100,
    depth: 210,
    height: 170,
  },
  {
    file: "bedDouble",
    label: "Double Bed",
    category: "Beds",
    width: 160,
    depth: 210,
    height: 50,
  },
  {
    file: "bedSingle",
    label: "Single Bed",
    category: "Beds",
    width: 100,
    depth: 210,
    height: 50,
  },
  {
    file: "cabinetBed",
    label: "Bed Cabinet",
    category: "Beds",
    width: 50,
    depth: 40,
    height: 55,
  },
  {
    file: "cabinetBedDrawer",
    label: "Bed Cabinet w/ Drawer",
    category: "Beds",
    width: 50,
    depth: 40,
    height: 55,
  },
  {
    file: "cabinetBedDrawerTable",
    label: "Bed Drawer Table",
    category: "Beds",
    width: 60,
    depth: 40,
    height: 70,
  },
  // Benches
  {
    file: "bench",
    label: "Bench",
    category: "Benches",
    width: 130,
    depth: 40,
    height: 45,
  },
  {
    file: "benchCushion",
    label: "Bench w/ Cushion",
    category: "Benches",
    width: 130,
    depth: 40,
    height: 45,
  },
  {
    file: "benchCushionLow",
    label: "Low Bench w/ Cushion",
    category: "Benches",
    width: 130,
    depth: 40,
    height: 40,
  },
  // Bookcases
  {
    file: "bookcaseClosed",
    label: "Bookcase (Closed)",
    category: "Storage",
    width: 80,
    depth: 30,
    height: 180,
  },
  {
    file: "bookcaseClosedDoors",
    label: "Bookcase w/ Doors",
    category: "Storage",
    width: 80,
    depth: 30,
    height: 180,
  },
  {
    file: "bookcaseClosedWide",
    label: "Wide Bookcase",
    category: "Storage",
    width: 120,
    depth: 30,
    height: 180,
  },
  {
    file: "bookcaseOpen",
    label: "Bookcase (Open)",
    category: "Storage",
    width: 80,
    depth: 30,
    height: 180,
  },
  {
    file: "bookcaseOpenLow",
    label: "Low Bookcase (Open)",
    category: "Storage",
    width: 80,
    depth: 30,
    height: 100,
  },
  // Cabinets / TV
  {
    file: "cabinetTelevision",
    label: "TV Cabinet",
    category: "Storage",
    width: 130,
    depth: 40,
    height: 50,
  },
  {
    file: "cabinetTelevisionDoors",
    label: "TV Cabinet w/ Doors",
    category: "Storage",
    width: 130,
    depth: 40,
    height: 50,
  },
  // Chairs
  {
    file: "chair",
    label: "Chair",
    category: "Chairs",
    width: 50,
    depth: 50,
    height: 90,
  },
  {
    file: "chairCushion",
    label: "Chair w/ Cushion",
    category: "Chairs",
    width: 50,
    depth: 55,
    height: 90,
  },
  {
    file: "chairDesk",
    label: "Desk Chair",
    category: "Chairs",
    width: 60,
    depth: 60,
    height: 100,
  },
  {
    file: "chairModernCushion",
    label: "Modern Chair",
    category: "Chairs",
    width: 55,
    depth: 55,
    height: 85,
  },
  {
    file: "chairModernFrameCushion",
    label: "Modern Frame Chair",
    category: "Chairs",
    width: 60,
    depth: 60,
    height: 90,
  },
  {
    file: "chairRounded",
    label: "Rounded Chair",
    category: "Chairs",
    width: 55,
    depth: 55,
    height: 80,
  },
  // Coat Rack
  {
    file: "coatRack",
    label: "Coat Rack",
    category: "Storage",
    width: 40,
    depth: 40,
    height: 150,
  },
  {
    file: "coatRackStanding",
    label: "Standing Coat Rack",
    category: "Storage",
    width: 40,
    depth: 40,
    height: 170,
  },
  // Desks
  {
    file: "desk",
    label: "Desk",
    category: "Desks",
    width: 140,
    depth: 70,
    height: 75,
  },
  {
    file: "deskCorner",
    label: "Corner Desk",
    category: "Desks",
    width: 200,
    depth: 140,
    height: 75,
  },
  // Doors
  {
    file: "doorway",
    label: "Doorway",
    category: "Doors",
    width: 90,
    depth: 20,
    height: 210,
  },
  {
    file: "doorwayFront",
    label: "Doorway (Front)",
    category: "Doors",
    width: 90,
    depth: 20,
    height: 210,
  },
  // Kitchen
  {
    file: "kitchenBarEnd",
    label: "Kitchen Bar End",
    category: "Kitchen",
    width: 60,
    depth: 60,
    height: 90,
  },
  {
    file: "kitchenCabinet",
    label: "Kitchen Cabinet",
    category: "Kitchen",
    width: 60,
    depth: 60,
    height: 90,
  },
  {
    file: "kitchenStoveElectric",
    label: "Electric Stove",
    category: "Kitchen",
    width: 60,
    depth: 60,
    height: 90,
  },
  // Lounge / Sofas
  {
    file: "loungeChair",
    label: "Lounge Chair",
    category: "Sofas",
    width: 80,
    depth: 80,
    height: 90,
  },
  {
    file: "loungeChairRelax",
    label: "Relax Chair",
    category: "Sofas",
    width: 80,
    depth: 95,
    height: 100,
  },
  {
    file: "loungeDesignChair",
    label: "Design Chair",
    category: "Sofas",
    width: 75,
    depth: 75,
    height: 85,
  },
  {
    file: "loungeDesignSofa",
    label: "Design Sofa",
    category: "Sofas",
    width: 160,
    depth: 80,
    height: 85,
  },
  {
    file: "loungeDesignSofaCorner",
    label: "Corner Design Sofa",
    category: "Sofas",
    width: 230,
    depth: 170,
    height: 85,
  },
  {
    file: "loungeSofa",
    label: "Sofa",
    category: "Sofas",
    width: 200,
    depth: 90,
    height: 85,
  },
  {
    file: "loungeSofaCorner",
    label: "Corner Sofa",
    category: "Sofas",
    width: 250,
    depth: 170,
    height: 85,
  },
  {
    file: "loungeSofaLong",
    label: "Long Sofa",
    category: "Sofas",
    width: 250,
    depth: 90,
    height: 85,
  },
  {
    file: "loungeSofaOttoman",
    label: "Sofa Ottoman",
    category: "Sofas",
    width: 80,
    depth: 80,
    height: 45,
  },
  // Rugs
  {
    file: "rugDoormat",
    label: "Doormat",
    category: "Rugs",
    width: 60,
    depth: 40,
    height: 2,
  },
  {
    file: "rugRectangle",
    label: "Rectangle Rug",
    category: "Rugs",
    width: 160,
    depth: 240,
    height: 2,
  },
  {
    file: "rugRound",
    label: "Round Rug",
    category: "Rugs",
    width: 150,
    depth: 150,
    height: 2,
  },
  {
    file: "rugRounded",
    label: "Rounded Rug",
    category: "Rugs",
    width: 160,
    depth: 240,
    height: 2,
  },
  {
    file: "rugSquare",
    label: "Square Rug",
    category: "Rugs",
    width: 150,
    depth: 150,
    height: 2,
  },
  // Stairs
  {
    file: "stairs",
    label: "Stairs",
    category: "Stairs",
    width: 100,
    depth: 200,
    height: 250,
  },
  {
    file: "stairsCorner",
    label: "Corner Stairs",
    category: "Stairs",
    width: 200,
    depth: 200,
    height: 250,
  },
  {
    file: "stairsOpen",
    label: "Open Stairs",
    category: "Stairs",
    width: 100,
    depth: 200,
    height: 250,
  },
  {
    file: "stairsOpenSingle",
    label: "Open Single Stairs",
    category: "Stairs",
    width: 100,
    depth: 200,
    height: 250,
  },
  // Stools
  {
    file: "stoolBar",
    label: "Bar Stool",
    category: "Chairs",
    width: 40,
    depth: 40,
    height: 75,
  },
  {
    file: "stoolBarSquare",
    label: "Square Bar Stool",
    category: "Chairs",
    width: 40,
    depth: 40,
    height: 75,
  },
  // Tables
  {
    file: "table",
    label: "Table",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableCloth",
    label: "Table w/ Cloth",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableCoffee",
    label: "Coffee Table",
    category: "Tables",
    width: 110,
    depth: 60,
    height: 45,
  },
  {
    file: "tableCoffeeGlass",
    label: "Glass Coffee Table",
    category: "Tables",
    width: 110,
    depth: 60,
    height: 45,
  },
  {
    file: "tableCoffeeGlassSquare",
    label: "Square Glass Coffee",
    category: "Tables",
    width: 70,
    depth: 70,
    height: 45,
  },
  {
    file: "tableCoffeeSquare",
    label: "Square Coffee Table",
    category: "Tables",
    width: 70,
    depth: 70,
    height: 45,
  },
  {
    file: "tableCross",
    label: "Cross Table",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableCrossCloth",
    label: "Cross Table w/ Cloth",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableGlass",
    label: "Glass Table",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableRound",
    label: "Round Table",
    category: "Tables",
    width: 100,
    depth: 100,
    height: 75,
  },
];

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

export const ModelBrowser = () => {
  const { addFurniture } = useStore();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return MODELS;
    return MODELS.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q),
    );
  }, [search]);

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
    return keys.map((cat) => ({ cat, items: map[cat] }));
  }, [filtered]);

  const handleAdd = (m: ModelEntry) => {
    addFurniture({
      type: m.label,
      modelPath: `/models/${m.file}.glb`,
      x: 150,
      y: 150,
      rotation: 0,
      scale: 1,
      color: CATEGORY_COLORS[m.category] ?? "#64748b",
      width: m.width,
      depth: m.depth,
      height: m.height,
      shading: "standard",
    });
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
                style={{ backgroundColor: CATEGORY_COLORS[cat] ?? "#64748b" }}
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
                  {/* Color dot + name */}
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{
                        backgroundColor:
                          CATEGORY_COLORS[m.category] ?? "#64748b",
                      }}
                    />
                    <span className="text-sm text-slate-700 truncate">
                      {m.label}
                    </span>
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
      </div>
    </div>
  );
};
