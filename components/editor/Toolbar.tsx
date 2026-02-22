"use client";

import React from "react";
import { useStore, FurnitureItem } from "@/store/useStore";
import { Button } from "@/components/ui/button";
import { Undo, Redo, PlusSquare, Maximize } from "lucide-react";

const FURNITURE_TYPES = [
  { type: "Chair", width: 50, depth: 50, height: 90, color: "#3b82f6" },
  { type: "Table", width: 120, depth: 80, height: 75, color: "#f59e0b" },
  { type: "Sofa", width: 200, depth: 90, height: 85, color: "#10b981" },
  { type: "Bed", width: 160, depth: 200, height: 50, color: "#8b5cf6" },
];

export const Toolbar = () => {
  const { addFurniture, undo, redo, historyIndex, history } = useStore();

  const handleAdd = (config: (typeof FURNITURE_TYPES)[0]) => {
    addFurniture({
      type: config.type,
      x: 100, // starting position
      y: 100,
      rotation: 0,
      scale: 1,
      color: config.color,
      width: config.width,
      depth: config.depth,
      height: config.height,
      shading: "standard",
    });
  };

  const canUndo =
    historyIndex > 0 || (historyIndex === 0 && history.length > 0);
  const canRedo = historyIndex < history.length - 1;

  return (
    <div className="flex flex-wrap items-center justify-between p-3 border-b border-slate-200/50 bg-white/70 backdrop-blur-md shadow-sm w-full relative z-10">
      <div className="flex items-center gap-4">
        <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/50 shadow-inner">
          <button
            onClick={undo}
            disabled={!canUndo}
            className={`p-1.5 rounded-lg transition-all ${canUndo ? "text-slate-700 hover:bg-white hover:shadow-sm" : "text-slate-400 cursor-not-allowed opacity-50"}`}
            title="Undo"
          >
            <Undo className="h-4 w-4" />
          </button>
          <div className="w-px h-4 bg-slate-300 mx-1"></div>
          <button
            onClick={redo}
            disabled={!canRedo}
            className={`p-1.5 rounded-lg transition-all ${canRedo ? "text-slate-700 hover:bg-white hover:shadow-sm" : "text-slate-400 cursor-not-allowed opacity-50"}`}
            title="Redo"
          >
            <Redo className="h-4 w-4" />
          </button>
        </div>

        <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide py-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:block mx-1">
            Furniture
          </span>
          {FURNITURE_TYPES.map((item) => (
            <button
              key={item.type}
              onClick={() => handleAdd(item)}
              className="group flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 rounded-xl transition-all shadow-sm hover:shadow"
            >
              <div
                className="w-3 h-3 rounded-sm shadow-sm opacity-80 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700">
                {item.type}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs font-medium text-slate-400 hidden lg:block pr-4">
        {history.length > 0 ? `${history.length} Actions` : "Fresh Space"}
      </div>
    </div>
  );
};
