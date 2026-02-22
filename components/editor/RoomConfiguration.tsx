'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    <div className="p-4 border border-slate-200 rounded-lg bg-white shadow-sm space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Room Configuration</h3>
      
      <div className="space-y-2">
        <Label htmlFor="width" className="text-slate-600">Width (cm)</Label>
        <Input 
          id="width" 
          type="number" 
          value={roomConfig.width}
          onChange={handleWidthChange}
          min={100}
          max={2000}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="length" className="text-slate-600">Length (cm)</Label>
        <Input 
          id="length" 
          type="number" 
          value={roomConfig.length}
          onChange={handleLengthChange}
          min={100}
          max={2000}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="color" className="text-slate-600">Floor Color</Label>
        <div className="flex items-center gap-2">
          <Input 
            id="color" 
            type="color" 
            value={roomConfig.colorScheme}
            onChange={handleColorChange}
            className="w-12 h-10 p-1 cursor-pointer"
          />
          <span className="text-sm text-slate-500 font-mono">{roomConfig.colorScheme}</span>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="wallColor" className="text-slate-600">Wall Color</Label>
        <div className="flex items-center gap-2">
          <Input 
            id="wallColor" 
            type="color" 
            value={roomConfig.wallColor}
            onChange={(e) => setRoomConfig({ wallColor: e.target.value })}
            className="w-12 h-10 p-1 cursor-pointer"
          />
          <span className="text-sm text-slate-500 font-mono">{roomConfig.wallColor}</span>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="roomShading" className="text-slate-600">Room Shading Mode</Label>
        <select
          id="roomShading"
          value={roomConfig.shading}
          onChange={(e) => setRoomConfig({ shading: e.target.value as 'standard' | 'flat' | 'wireframe' })}
          className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="standard">Standard (Realistic)</option>
          <option value="flat">Flat (Low-poly)</option>
          <option value="wireframe">Wireframe</option>
        </select>
      </div>
    </div>
  );
};
