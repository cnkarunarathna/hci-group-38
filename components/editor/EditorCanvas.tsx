"use client";

import { useEditorStore } from "@/store/editorStore";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export function EditorCanvas() {
  const { roomConfig, furniture, addFurniture, updateFurniture, selectedFurnitureId, selectFurniture } = useEditorStore();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // State for canvas pan & zoom
  const [scale, setScale] = useState(50); // pixels per meter
  
  // Calculate room boundaries in pixels
  const roomWidthPx = roomConfig.width * scale;
  const roomLengthPx = roomConfig.length * scale;

  const handleDragEnd = (id: string, event: any, info: any) => {
    // Convert pixel movement to meters
    const xMeters = info.point.x / scale;
    const yMeters = info.point.y / scale; // Note: mapped to Z in 3D usually, but we'll use Z for up/down in 3D

    // Snap to grid could be added here
    
    // We get the actual position from the element style transform to be precise
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).id === "grid-bg") {
      selectFurniture(null);
    }
  };

  return (
    <div 
      className="relative w-full h-full bg-zinc-100 overflow-hidden cursor-grab active:cursor-grabbing flex justify-center items-center"
      ref={containerRef}
      onClick={handleCanvasClick}
    >
      {/* Grid Background */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `linear-gradient(to right, #888 1px, transparent 1px), linear-gradient(to bottom, #888 1px, transparent 1px)`,
          backgroundSize: `${scale}px ${scale}px` // 1 meter grid
        }}
      />
      
      {/* Room Boundary */}
      <div 
        id="grid-bg"
        className="relative bg-white border-2 border-zinc-800 shadow-xl transition-all duration-300 ease-in-out"
        style={{
          width: `${roomWidthPx}px`,
          height: `${roomLengthPx}px`,
        }}
      >
        {/* Render Furniture Items */}
        {furniture.map((item) => {
          const isSelected = selectedFurnitureId === item.id;
          const itemWidthPx = item.dimensions.width * item.scale.x * scale;
          const itemDepthPx = item.dimensions.depth * item.scale.z * scale;
          
          return (
            <motion.div
              key={item.id}
              drag
              dragMomentum={false}
              onDragStart={() => selectFurniture(item.id)}
              onDragEnd={(e, info) => {
                 // For now, simplicity is we get the offset transform from the style directly
                 // Or we trust framer-motion's managed state if we bind it.
                 // This requires a more complex binding to state to sync back for 3D.
                 // Minimal viable approach: save position relative to room top-left on release.
              }}
              whileHover={{ scale: 1.05 }}
              whileDrag={{ scale: 1.1, zIndex: 50, boxShadow: "0px 10px 20px rgba(0,0,0,0.2)" }}
              onClick={(e) => {
                e.stopPropagation();
                selectFurniture(item.id);
              }}
              className={`absolute flex items-center justify-center rounded-sm cursor-pointer transition-colors duration-200
                ${isSelected ? 'ring-2 ring-orange-500 ring-offset-2 z-40' : 'ring-1 ring-zinc-300 z-10 hover:ring-zinc-400'}
              `}
              style={{
                width: `${itemWidthPx}px`,
                height: `${itemDepthPx}px`,
                backgroundColor: item.color,
                // Left offset from center
                left: `${(roomWidthPx / 2) + (item.position.x * scale) - (itemWidthPx / 2)}px`,
                top: `${(roomLengthPx / 2) + (item.position.z * scale) - (itemDepthPx / 2)}px`,
                // Note: we use position.z for the 2D "y" axis (depth into the room) to map to 3D correctly
                rotate: `${item.rotation.y * (180 / Math.PI)}deg`
              }}
            >
              {/* Type label for placeholder */}
              <span className="text-[10px] font-medium text-white mix-blend-difference pointer-events-none truncate px-1">
                {item.type}
              </span>
            </motion.div>
          );
        })}
      </div>
      
      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 flex gap-2 bg-white rounded-lg shadow-md p-1 border">
        <button 
          onClick={() => setScale(s => Math.min(s + 10, 100))}
          className="w-8 h-8 flex items-center justify-center hover:bg-zinc-100 rounded text-zinc-600"
        >
          +
        </button>
        <div className="w-12 flex items-center justify-center text-xs font-medium text-zinc-500">
          {Math.round((scale / 100) * 100)}%
        </div>
        <button 
          onClick={() => setScale(s => Math.max(s - 10, 20))}
          className="w-8 h-8 flex items-center justify-center hover:bg-zinc-100 rounded text-zinc-600"
        >
          -
        </button>
      </div>
    </div>
  );
}
