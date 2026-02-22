'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
// import { Slider } from '@/components/ui/slider'; // Will add once installed

export const PropertiesPanel = () => {
  const { activeItem, furnitureLayout, updateFurniture, removeFurniture, setActiveItem } = useStore();

  const item = furnitureLayout.find((f) => f.id === activeItem);

  if (!item) {
    return (
      <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 shadow-sm text-center text-slate-500">
        <p className="text-sm">Select an item to view properties</p>
      </div>
    );
  }

  return (
    <div className="p-4 border border-slate-200 rounded-lg bg-white shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800">{item.type} Properties</h3>
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-red-500 hover:text-red-700 hover:bg-red-50"
          onClick={() => {
            removeFurniture(item.id);
            setActiveItem(null);
          }}
          title="Delete Item"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="x-pos">Position X</Label>
          <Input 
            id="x-pos" 
            type="number" 
            value={Math.round(item.x)}
            onChange={(e) => updateFurniture(item.id, { x: Number(e.target.value) })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="y-pos">Position Y</Label>
          <Input 
            id="y-pos" 
            type="number" 
            value={Math.round(item.y)}
            onChange={(e) => updateFurniture(item.id, { y: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="rotation">Rotation ({item.rotation}°)</Label>
        <Input 
          id="rotation" 
          type="number"
          value={item.rotation}
          onChange={(e) => updateFurniture(item.id, { rotation: Number(e.target.value) })}
          min={0}
          max={360}
        />
        {/* We can use a slider here later */}
      </div>

      <div className="space-y-2">
        <Label htmlFor="scale">Scale ({item.scale.toFixed(2)})</Label>
        <Input 
          id="scale" 
          type="number"
          step="0.1"
          value={item.scale}
          onChange={(e) => updateFurniture(item.id, { scale: Number(e.target.value) })}
          min={0.5}
          max={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="item-color">Color</Label>
        <div className="flex items-center gap-2">
          <Input 
            id="item-color" 
            type="color" 
            value={item.color}
            onChange={(e) => updateFurniture(item.id, { color: e.target.value })}
            className="w-12 h-10 p-1 cursor-pointer"
          />
          <span className="text-sm text-slate-500 font-mono flex-1 uppercase">{item.color}</span>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="itemShading" className="text-slate-600">Shading Mode</Label>
        <select
          id="itemShading"
          value={item.shading || 'standard'}
          onChange={(e) => updateFurniture(item.id, { shading: e.target.value as 'standard' | 'flat' | 'wireframe' })}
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
