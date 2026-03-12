"use client";

import React, { useRef, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { Undo, Redo, PaintBucket, Layers } from "lucide-react";
import { toast } from "sonner";

export const Toolbar = () => {
  const {
    addFurniture,
    undo,
    redo,
    historyIndex,
    history,
    furnitureLayout,
    updateFurniture,
  } = useStore();
  const globalColorRef = useRef<HTMLInputElement>(null);

  const canUndo =
    historyIndex > 0 || (historyIndex === 0 && history.length > 0);
  const canRedo = historyIndex < history.length - 1;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcuts when typing in an input, textarea, or select
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const isMac = navigator.platform.toUpperCase().includes("MAC");
      const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;

      if (ctrlOrCmd && !e.shiftKey && e.key === "z") {
        e.preventDefault();
        undo();
      } else if (
        ctrlOrCmd &&
        (e.key === "y" || (e.shiftKey && e.key === "z"))
      ) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  const handleApplyColorToAll = (color: string) => {
    if (furnitureLayout.length === 0) {
      toast.info("No furniture items to colour.");
      return;
    }
    furnitureLayout.forEach((item) => updateFurniture(item.id, { color }));
    toast.success(`Applied colour to all ${furnitureLayout.length} items.`);
  };

  const handleApplyShadingToAll = (
    shading: "standard" | "flat" | "wireframe",
  ) => {
    if (furnitureLayout.length === 0) {
      toast.info("No furniture items to shade.");
      return;
    }
    furnitureLayout.forEach((item) => updateFurniture(item.id, { shading }));
    toast.success(
      `Applied "${shading}" shading to all ${furnitureLayout.length} items.`,
    );
  };

  return (
    <div className="flex flex-wrap items-center justify-between p-3 border-b border-slate-200/50 bg-white/70 backdrop-blur-md shadow-sm w-full relative z-10 gap-y-2">
                 {" "}
      <div className="flex items-center gap-3 flex-wrap">
                        {/* Undo / Redo */}               {" "}
        <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/50 shadow-inner">
                             {" "}
          <button
            onClick={undo}
            disabled={!canUndo}
            aria-label="Undo last action (Ctrl+Z / Cmd+Z)"
            title="Undo (Ctrl+Z / Cmd+Z)"
            className={`p-1.5 rounded-lg transition-all ${
              canUndo
                ? "text-slate-700 hover:bg-white hover:shadow-sm"
                : "text-slate-400 cursor-not-allowed opacity-50"
            }`}
          >
                                    <Undo className="h-4 w-4" />               
               {" "}
          </button>
                              <div className="w-px h-4 bg-slate-300 mx-1" />   
                         {" "}
          <button
            onClick={redo}
            disabled={!canRedo}
            aria-label="Redo last action (Ctrl+Y / Cmd+Shift+Z)"
            title="Redo (Ctrl+Y / Cmd+Shift+Z)"
            className={`p-1.5 rounded-lg transition-all ${
              canRedo
                ? "text-slate-700 hover:bg-white hover:shadow-sm"
                : "text-slate-400 cursor-not-allowed opacity-50"
            }`}
          >
                                    <Redo className="h-4 w-4" />               
               {" "}
          </button>
                         {" "}
        </div>
                       {" "}
        <div className="h-6 w-px bg-slate-200 hidden sm:block" />               {" "}
        {/* Apply Colour to All */}               {" "}
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
                             {" "}
          <PaintBucket className="h-3.5 w-3.5 text-slate-500" />               
             {" "}
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                                    All Color                    {" "}
          </span>
                             {" "}
          <input
            ref={globalColorRef}
            type="color"
            defaultValue="#f59e0b"
            onChange={(e) => handleApplyColorToAll(e.target.value)}
            aria-label="Apply colour to all furniture items"
            title="Apply colour to all furniture"
            className="w-5 h-5 rounded cursor-pointer border-0 p-0 bg-transparent"
          />
                         {" "}
        </div>
                        {/* Apply Shading to All */}               {" "}
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2 py-1 shadow-sm">
                             {" "}
          <Layers className="h-3.5 w-3.5 text-slate-500 shrink-0" />           
                 {" "}
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                                    All Shade                    {" "}
          </span>
                             {" "}
          <select
            onChange={(e) =>
              handleApplyShadingToAll(
                e.target.value as "standard" | "flat" | "wireframe",
              )
            }
            defaultValue=""
            aria-label="Apply shading to all furniture items"
            title="Apply shading mode to all furniture"
            className="text-xs font-medium text-slate-600 bg-transparent border-0 outline-none cursor-pointer focus:ring-0 py-0.5 pr-1"
          >
                                   {" "}
            <option value="" disabled>
                                          Shading…                        {" "}
            </option>
                                    <option value="standard">Standard</option> 
                                  <option value="flat">Flat</option>           
                        <option value="wireframe">Wireframe</option>           
                   {" "}
          </select>
                         {" "}
        </div>
                   {" "}
      </div>
                 {" "}
      <div className="flex items-center gap-3">
                       {" "}
        <span className="text-xs font-medium text-slate-400 hidden lg:block">
                             {" "}
          {furnitureLayout.length > 0
            ? `${furnitureLayout.length} item${furnitureLayout.length !== 1 ? "s" : ""}`
            : "Empty room"}
                         {" "}
        </span>
                       {" "}
        <span className="text-[10px] text-slate-300 font-mono hidden lg:block">
                              Ctrl+Z / Ctrl+Y · Cmd+Z / Cmd+Shift+Z            
             {" "}
        </span>
                   {" "}
      </div>
             {" "}
    </div>
  );
};
