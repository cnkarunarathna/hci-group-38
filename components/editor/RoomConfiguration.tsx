"use client";

import React from "react";
import { useStore, RoomShape } from "@/store/useStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ROOM_SHAPES: { value: RoomShape; label: string; icon: React.ReactNode }[] = [
  {
    value: "rectangular",
    label: "Rect",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <rect x="3" y="6" width="18" height="12" rx="1" stroke="currentColor" strokeWidth="1.8" fill="none" />
      </svg>
    ),
  },
  {
    value: "square",
    label: "Square",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        <rect x="4" y="4" width="16" height="16" rx="1" stroke="currentColor" strokeWidth="1.8" fill="none" />
      </svg>
    ),
  },
];

export const RoomConfiguration = () => {
  const { roomConfig, setRoomConfig } = useStore();

  return (
    <div className="p-5 border border-slate-200/60 rounded-xl bg-white/70 backdrop-blur-md shadow-sm space-y-5">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200/50 pb-3">
        Room Config
      </h3>

      {/* Room Shape Selector */}
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-500">Room Shape</Label>
        <div
          className="flex gap-2"
          role="group"
          aria-label="Room shape selection"
        >
          {ROOM_SHAPES.map((shape) => {
            const isActive = (roomConfig.shape ?? "rectangular") === shape.value;
            return (
              <button
                key={shape.value}
                onClick={() => setRoomConfig({ shape: shape.value })}
                aria-pressed={isActive}
                title={shape.label}
                className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg border text-xs font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                  isActive
                    ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm"
                    : "border-slate-200 bg-white/50 text-slate-500 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {shape.icon}
                <span className="leading-none">{shape.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {roomConfig.shape === "square" ? (
        <div className="space-y-1.5">
          <Label
            htmlFor="size"
            className="text-xs font-semibold text-slate-500"
          >
            Size (m)
          </Label>
          <Input
            id="size"
            type="number"
            value={roomConfig.width ? Number((roomConfig.width / 100).toFixed(3)) : ""}
            onChange={(e) => {
              const val = Number(e.target.value) * 100;
              setRoomConfig({ width: val, length: val });
            }}
            step="0.001"
            min={1}
            max={20}
            aria-label="Room size in meters"
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner w-full"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="width"
              className="text-xs font-semibold text-slate-500"
            >
              Width (m)
            </Label>
            <Input
              id="width"
              type="number"
              value={roomConfig.width ? Number((roomConfig.width / 100).toFixed(3)) : ""}
              onChange={(e) => setRoomConfig({ width: Number(e.target.value) * 100 })}
              step="0.001"
              min={1}
              max={20}
              aria-label="Room width in meters"
              className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="length"
              className="text-xs font-semibold text-slate-500"
            >
              Length (m)
            </Label>
            <Input
              id="length"
              type="number"
              value={roomConfig.length ? Number((roomConfig.length / 100).toFixed(3)) : ""}
              onChange={(e) => setRoomConfig({ length: Number(e.target.value) * 100 })}
              step="0.001"
              min={1}
              max={20}
              aria-label="Room length in meters"
              className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner"
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="floor-color"
            className="text-xs font-semibold text-slate-500"
          >
            Floor Color
          </Label>
          <div className="flex items-center gap-2 bg-white/50 border border-slate-200 rounded-lg p-1 shadow-inner h-9">
            <input
              id="floor-color"
              type="color"
              value={roomConfig.colorScheme || "#ffffff"}
              onChange={(e) => setRoomConfig({ colorScheme: e.target.value })}
              aria-label="Floor colour"
              className="w-6 h-6 rounded cursor-pointer border-0 p-0 bg-transparent"
            />
            <span className="text-xs text-slate-600 font-medium uppercase font-mono">
              {roomConfig.colorScheme}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="wall-color"
            className="text-xs font-semibold text-slate-500"
          >
            Wall Color
          </Label>
          <div className="flex items-center gap-2 bg-white/50 border border-slate-200 rounded-lg p-1 shadow-inner h-9">
            <input
              id="wall-color"
              type="color"
              value={roomConfig.wallColor || "#ffffff"}
              onChange={(e) => setRoomConfig({ wallColor: e.target.value })}
              aria-label="Wall colour"
              className="w-6 h-6 rounded cursor-pointer border-0 p-0 bg-transparent"
            />
            <span className="text-xs text-slate-600 font-medium uppercase font-mono">
              {roomConfig.wallColor}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-1.5 pb-2">
        <Label
          htmlFor="roomShading"
          className="text-xs font-semibold text-slate-500"
        >
          View Mode
        </Label>
        <select
          id="roomShading"
          value={roomConfig.shading}
          onChange={(e) =>
            setRoomConfig({
              shading: e.target.value as "standard" | "flat" | "wireframe",
            })
          }
          aria-label="Room shading mode"
          className="flex h-9 w-full items-center justify-between rounded-lg border border-slate-200 bg-white/50 px-3 py-2 text-xs font-medium text-slate-700 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          <option value="standard">Standard (Realistic)</option>
          <option value="flat">Flat (Low-poly)</option>
          <option value="wireframe">Wireframe</option>
        </select>
      </div>
    </div>
  );
};
