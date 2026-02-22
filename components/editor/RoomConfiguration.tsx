"use client";

import React from "react";
import { useStore } from "@/store/useStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const RoomConfiguration = () => {
  const { roomConfig, setRoomConfig } = useStore();

  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRoomConfig({ width: Number(e.target.value) });
  };

  const handleLengthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRoomConfig({ length: Number(e.target.value) });
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRoomConfig({ colorScheme: e.target.value });
  };

  return (
    <div className="p-5 border border-slate-200/60 rounded-xl bg-white/70 backdrop-blur-md shadow-sm space-y-5">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200/50 pb-3">
        Room Config
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="width"
            className="text-xs font-semibold text-slate-500"
          >
            Width (cm)
          </Label>
          <Input
            id="width"
            type="number"
            value={roomConfig.width || ""}
            onChange={handleWidthChange}
            min={100}
            max={2000}
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner"
          />
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="length"
            className="text-xs font-semibold text-slate-500"
          >
            Length (cm)
          </Label>
          <Input
            id="length"
            type="number"
            value={roomConfig.length || ""}
            onChange={handleLengthChange}
            min={100}
            max={2000}
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="color"
            className="text-xs font-semibold text-slate-500"
          >
            Floor Color
          </Label>
          <div className="flex items-center gap-2 bg-white/50 border border-slate-200 rounded-lg p-1 shadow-inner h-9">
            <input
              id="color"
              type="color"
              value={roomConfig.colorScheme || "#ffffff"}
              onChange={handleColorChange}
              className="w-6 h-6 rounded cursor-pointer border-0 p-0 bg-transparent"
            />
            <span className="text-xs text-slate-600 font-medium uppercase font-mono">
              {roomConfig.colorScheme}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="wallColor"
            className="text-xs font-semibold text-slate-500"
          >
            Wall Color
          </Label>
          <div className="flex items-center gap-2 bg-white/50 border border-slate-200 rounded-lg p-1 shadow-inner h-9">
            <input
              id="wallColor"
              type="color"
              value={roomConfig.wallColor || "#ffffff"}
              onChange={(e) => setRoomConfig({ wallColor: e.target.value })}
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
