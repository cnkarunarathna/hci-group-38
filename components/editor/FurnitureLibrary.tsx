"use client";

import { useEditorStore, FurnitureItem } from "@/store/editorStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Box, Layers, Armchair } from "lucide-react";

export function FurnitureLibrary() {
  const { addFurniture } = useEditorStore();

  const libraryItems = [
    {
      type: "Sofa",
      icon: Armchair,
      color: "#f97316", // orange-500
      dimensions: { width: 2.0, height: 0.8, depth: 0.9 }
    },
    {
      type: "Table",
      icon: Box,
      color: "#8b5cf6", // violet-500
      dimensions: { width: 1.5, height: 0.75, depth: 0.8 }
    },
    {
      type: "Cabinet",
      icon: Layers,
      color: "#10b981", // emerald-500
      dimensions: { width: 1.2, height: 2.0, depth: 0.5 }
    }
  ];

  const handleAddItem = (item: any) => {
    // Basic addition logic. By default place it in front of camera or center
    const newItem: Omit<FurnitureItem, 'id'> = {
      type: item.type,
      position: { x: 0, y: item.dimensions.height / 2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      color: item.color,
      dimensions: item.dimensions
    };
    
    addFurniture(newItem);
  };

  return (
    <Card className="rounded-none border-x-0 border-t-0 shadow-none">
      <CardHeader className="py-4">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Box className="h-4 w-4 text-orange-500" />
          Furniture Library
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {libraryItems.map((item, idx) => (
            <Button 
              key={idx}
              variant="outline" 
              className="h-auto py-3 flex flex-col items-center gap-2 text-xs text-zinc-600 hover:text-orange-600 hover:border-orange-200 hover:bg-orange-50 transition-all"
              onClick={() => handleAddItem(item)}
            >
              <div 
                className="w-8 h-8 rounded flex items-center justify-center opacity-80 mix-blend-multiply"
                style={{ backgroundColor: `${item.color}33` }}
              >
                <item.icon className="h-5 w-5" style={{ color: item.color }} />
              </div>
              {item.type}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
