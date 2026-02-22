"use client";

import { useEditorStore } from "@/store/editorStore";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Square, Type, Palette } from "lucide-react";

export function RoomConfiguration() {
  const { roomConfig, setRoomConfig } = useEditorStore();

  return (
    <Card className="rounded-none border-x-0 border-t-0 shadow-none">
      <CardHeader className="py-4">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Square className="h-4 w-4 text-orange-500" />
          Room Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Dimensions */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Dimensions (m)</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="width" className="text-xs text-zinc-600">Width</Label>
              <Input 
                id="width" 
                type="number" 
                step="0.1"
                min="1"
                value={roomConfig.width}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRoomConfig({ width: parseFloat(e.target.value) || 1 })}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="length" className="text-xs text-zinc-600">Length</Label>
              <Input 
                id="length" 
                type="number" 
                step="0.1"
                min="1"
                value={roomConfig.length}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRoomConfig({ length: parseFloat(e.target.value) || 1 })}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="height" className="text-xs text-zinc-600">Height</Label>
              <Input 
                id="height" 
                type="number" 
                step="0.1"
                min="1"
                value={roomConfig.height}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRoomConfig({ height: parseFloat(e.target.value) || 1 })}
                className="h-8 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Shape */}
        <div className="space-y-3 border-t pt-4">
          <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
             <Type className="h-3 w-3" /> Shape
          </h4>
          <Select 
            value={roomConfig.shape} 
            onValueChange={(val: any) => setRoomConfig({ shape: val })}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="Select Shape" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rectangular">Rectangular</SelectItem>
              <SelectItem value="l-shaped">L-Shaped (Coming Soon)</SelectItem>
              <SelectItem value="t-shaped">T-Shaped (Coming Soon)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Colors */}
        <div className="space-y-3 border-t pt-4">
          <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
             <Palette className="h-3 w-3" /> Materials
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="floorColor" className="text-xs text-zinc-600">Floor Color</Label>
              <div className="flex items-center gap-2">
                <input 
                  type="color" 
                  id="floorColor"
                  value={roomConfig.floorColor}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRoomConfig({ floorColor: e.target.value })}
                  className="w-6 h-6 p-0 border-0 rounded cursor-pointer"
                />
                <span className="text-xs text-zinc-400 font-mono">{roomConfig.floorColor}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="wallColor" className="text-xs text-zinc-600">Wall Color</Label>
              <div className="flex items-center gap-2">
                <input 
                  type="color" 
                  id="wallColor"
                  value={roomConfig.wallColor}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRoomConfig({ wallColor: e.target.value })}
                  className="w-6 h-6 p-0 border-0 rounded cursor-pointer"
                />
                <span className="text-xs text-zinc-400 font-mono">{roomConfig.wallColor}</span>
              </div>
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
