"use client";

import { useEditorStore } from "@/store/editorStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Settings2, Trash2 } from "lucide-react";

export function PropertiesPanel() {
  const { furniture, selectedFurnitureId, updateFurniture, removeFurniture } = useEditorStore();

  const selectedItem = furniture.find((f) => f.id === selectedFurnitureId);

  if (!selectedItem) {
    return (
      <Card className="rounded-none border-0 shadow-none h-full bg-zinc-50 flex items-center justify-center">
        <CardContent className="text-center text-zinc-400 text-sm">
          Select an item to view properties
        </CardContent>
      </Card>
    );
  }

  const handlePositionChange = (axis: 'x' | 'y' | 'z', value: string) => {
    updateFurniture(selectedItem.id, {
      position: { ...selectedItem.position, [axis]: parseFloat(value) || 0 }
    });
  };

  const handleRotationChange = (value: string) => {
    // Only dealing with Y block rotation generally in this visualizer context for simplicity
    updateFurniture(selectedItem.id, {
      rotation: { ...selectedItem.rotation, y: parseFloat(value) || 0 }
    });
  };

  return (
    <Card className="rounded-none border-x-0 border-t-0 border-b-0 shadow-none h-full overflow-y-auto">
      <CardHeader className="py-4 bg-zinc-50 border-b">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Settings2 className="h-4 w-4 text-amber-500" />
              Properties
            </CardTitle>
            <CardDescription className="text-xs mt-1 text-zinc-500">{selectedItem.type}</CardDescription>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
            onClick={() => removeFurniture(selectedItem.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-5 py-5">
        
        {/* Transform: Position */}
        <div className="space-y-3">
          <h4 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Position (m)</h4>
          <div className="grid grid-cols-2 gap-3 pb-2">
            <div className="space-y-1.5 flex items-center">
              <Label className="text-[10px] text-zinc-500 w-4 pl-1">X</Label>
              <Input 
                type="number" step="0.1" 
                value={(selectedItem.position.x || 0).toFixed(2)} 
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handlePositionChange('x', e.target.value)}
                className="h-7 text-xs flex-1 rounded-sm"
              />
            </div>
            <div className="space-y-1.5 flex items-center">
              <Label className="text-[10px] text-zinc-500 w-4 pl-1">Z</Label>
              <Input 
                type="number" step="0.1" 
                value={(selectedItem.position.z || 0).toFixed(2)} 
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handlePositionChange('z', e.target.value)}
                className="h-7 text-xs flex-1 rounded-sm"
              />
            </div>
          </div>
        </div>

        {/* Transform: Rotation */}
        <div className="space-y-3 border-t pt-4">
          <h4 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider flex justify-between">
            <span>Rotation (rad)</span>
            <span className="text-zinc-400 normal-case font-normal text-[10px]">Y Axis</span>
          </h4>
          <div className="flex items-center justify-between">
            <input 
              type="range" 
              min="-3.14" 
              max="3.14" 
              step="0.05"
              value={selectedItem.rotation.y || 0}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleRotationChange(e.target.value)}
              className="w-full accent-orange-500"
            />
            <span className="text-xs font-mono ml-3 text-zinc-500 w-8 text-right">
              {Number(selectedItem.rotation.y).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Appearance */}
        <div className="space-y-3 border-t pt-4">
          <h4 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Appearance</h4>
          <div className="flex items-center justify-between">
            <Label className="text-xs text-zinc-600">Color</Label>
            <div className="flex items-center gap-2 bg-zinc-100 px-2 py-1 rounded">
              <input 
                type="color"
                value={selectedItem.color}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFurniture(selectedItem.id, { color: e.target.value })}
                className="w-5 h-5 p-0 border-0 rounded cursor-pointer"
              />
              <span className="text-xs text-zinc-500 font-mono uppercase">{selectedItem.color}</span>
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
