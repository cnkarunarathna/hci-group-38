"use client";

import React from "react";
import { useStore } from "@/store/useStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, Box } from "lucide-react";
import { Slider } from "@/components/ui/slider";

export const PropertiesPanel = () => {
  const {
    activeItem,
    furnitureLayout,
    updateFurniture,
    removeFurniture,
    setActiveItem,
  } = useStore();

  const item = furnitureLayout.find((f) => f.id === activeItem);

  if (!item) {
    return (
      <div className="p-6 border border-slate-200/50 rounded-xl bg-white/40 backdrop-blur shadow-sm text-center flex flex-col items-center justify-center min-h-[160px]">
        <div className="w-10 h-10 rounded-full bg-slate-100/80 flex items-center justify-center mb-3 text-slate-400 shadow-inner border border-slate-200/50">
          <Box className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium text-slate-500">Select an item</p>
        <p className="text-xs text-slate-400 mt-1">
          Click on furniture to view properties
        </p>
      </div>
    );
  }

  return (
    <div className="p-5 border border-slate-200/60 rounded-xl bg-white/70 backdrop-blur-md shadow-sm space-y-5">
      <div className="flex justify-between items-center border-b border-slate-200/50 pb-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          {item.type} Properties
        </h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          onClick={() => {
            removeFurniture(item.id);
            setActiveItem(null);
          }}
          title="Delete Item"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="x-pos"
            className="text-xs font-semibold text-slate-500"
          >
            Position X
          </Label>
          <Input
            id="x-pos"
            type="number"
            value={Math.round(item.x)}
            onChange={(e) =>
              updateFurniture(item.id, { x: Number(e.target.value) })
            }
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="y-pos"
            className="text-xs font-semibold text-slate-500"
          >
            Position Y
          </Label>
          <Input
            id="y-pos"
            type="number"
            value={Math.round(item.y)}
            onChange={(e) =>
              updateFurniture(item.id, { y: Number(e.target.value) })
            }
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5 col-span-2">
          <div className="flex justify-between items-center mb-1">
            <Label
              htmlFor="rotation"
              className="text-xs font-semibold text-slate-500"
            >
              Rotation ({Math.round(item.rotation)}°)
            </Label>
            <Input
              id="rotation"
              type="number"
              value={Math.round(item.rotation)}
              onChange={(e) =>
                updateFurniture(item.id, { rotation: Number(e.target.value) })
              }
              className="h-7 w-16 text-xs rounded border-slate-200 shadow-inner px-2 py-1"
            />
          </div>
          <Slider
            value={[item.rotation]}
            min={0}
            max={360}
            step={1}
            onValueChange={(vals) =>
              updateFurniture(item.id, { rotation: vals[0] })
            }
            className="py-1"
          />
        </div>

        <div className="space-y-1.5 col-span-2">
          <Label
            htmlFor="scale"
            className="text-xs font-semibold text-slate-500"
          >
            Scale
          </Label>
          <Input
            id="scale"
            type="number"
            step="0.1"
            value={item.scale}
            onChange={(e) =>
              updateFurniture(item.id, { scale: Number(e.target.value) })
            }
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {!item.textured ? (
          <div className="space-y-1.5">
            <Label
              htmlFor="item-color"
              className="text-xs font-semibold text-slate-500"
            >
              Color
            </Label>
            <div className="flex items-center gap-2 bg-white/50 border border-slate-200 rounded-lg p-1 shadow-inner h-9">
              <input
                id="item-color"
                type="color"
                value={item.color || "#ffffff"}
                onChange={(e) =>
                  updateFurniture(item.id, { color: e.target.value })
                }
                aria-label="Furniture item colour"
                title="Pick item colour"
                className="w-6 h-6 rounded cursor-pointer border-0 p-0 bg-transparent"
              />
              <span className="text-xs text-slate-600 font-medium uppercase font-mono">
                {item.color}
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500">
              Color
            </Label>
            <div className="flex items-center h-9 px-2 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-xs text-slate-400 italic">
                Baked textures — no override
              </span>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label
            htmlFor="itemShading"
            className="text-xs font-semibold text-slate-500"
          >
            Shading
          </Label>
          <select
            id="itemShading"
            value={item.shading || "standard"}
            onChange={(e) =>
              updateFurniture(item.id, {
                shading: e.target.value as "standard" | "flat" | "wireframe",
              })
            }
            aria-label="Furniture item shading mode"
            title="Pick shading mode"
            className="flex h-9 w-full items-center justify-between rounded-lg border border-slate-200 bg-white/50 px-3 py-2 text-xs font-medium text-slate-700 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <option value="standard">Standard</option>
            <option value="flat">Flat</option>
            <option value="wireframe">Wire</option>
          </select>
        </div>
      </div>
    </div>
  );
};
