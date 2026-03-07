"use client";

import React, { useRef, useState, useEffect } from "react";
import { useStore, FurnitureItem } from "@/store/useStore";
import { RotateCw } from "lucide-react";

export const EditorCanvas = () => {
  const {
    roomConfig,
    furnitureLayout,
    activeItem,
    setActiveItem,
    updateFurniture,
  } = useStore();
  const canvasRef = useRef<HTMLDivElement>(null);

  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  const [dragInfo, setDragInfo] = useState<{
    id: string;
    startX: number;
    startY: number;
    initialItemX: number;
    initialItemY: number;
  } | null>(null);

  // Rotate state
  const [isRotating, setIsRotating] = useState(false);
  const [rotateInfo, setRotateInfo] = useState<{
    id: string;
    startX: number;
    startY: number;
    initialRotation: number;
    centerX: number;
    centerY: number;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent, item: FurnitureItem) => {
    e.stopPropagation();
    setActiveItem(item.id);
    setIsDragging(true);
    setDragInfo({
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      initialItemX: item.x,
      initialItemY: item.y,
    });
    // Capture pointer events so drag works even if moving mouse too fast
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleRotatePointerDown = (
    e: React.PointerEvent,
    item: FurnitureItem,
  ) => {
    e.stopPropagation();
    setActiveItem(item.id);
    setIsRotating(true);

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (canvasRect) {
      const centerX = canvasRect.left + item.x;
      const centerY = canvasRect.top + item.y;

      setRotateInfo({
        id: item.id,
        startX: e.clientX,
        startY: e.clientY,
        initialRotation: item.rotation,
        centerX,
        centerY,
      });
    }

    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging && dragInfo) {
      // Calculate delta
      const deltaX = e.clientX - dragInfo.startX;
      const deltaY = e.clientY - dragInfo.startY;

      // Update position
      updateFurniture(dragInfo.id, {
        x: dragInfo.initialItemX + deltaX,
        y: dragInfo.initialItemY + deltaY,
      });
    } else if (isRotating && rotateInfo) {
      // Calculate angle
      const dx1 = rotateInfo.startX - rotateInfo.centerX;
      const dy1 = rotateInfo.startY - rotateInfo.centerY;
      const startAngle = Math.atan2(dy1, dx1);

      const dx2 = e.clientX - rotateInfo.centerX;
      const dy2 = e.clientY - rotateInfo.centerY;
      const currentAngle = Math.atan2(dy2, dx2);

      const deltaAngle = (currentAngle - startAngle) * (180 / Math.PI);

      let newRotation = (rotateInfo.initialRotation + deltaAngle) % 360;
      if (newRotation < 0) newRotation += 360;

      updateFurniture(rotateInfo.id, {
        rotation: newRotation,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    setDragInfo(null);
    setIsRotating(false);
    setRotateInfo(null);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const handleCanvasClick = (e: React.PointerEvent) => {
    if (!isDragging && e.target === e.currentTarget) {
      setActiveItem(null);
    }
  };

  return (
    <div
      className="relative bg-slate-100 w-full h-full overflow-hidden border border-slate-300 rounded shadow-inner flex items-center justify-center"
      onPointerDown={handleCanvasClick}
    >
      {/* Container that represents the room itself, centered */}
      <div
        ref={canvasRef}
        className="relative bg-white shadow-xl transition-all"
        onPointerDown={handleCanvasClick}
        style={{
          width: `${roomConfig.width}px`,
          height: `${roomConfig.length}px`,
          backgroundColor: roomConfig.colorScheme,
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
          backgroundSize: "50px 50px", // Grid size 50cm
        }}
      >
        {furnitureLayout.map((item) => {
          const isActive = activeItem === item.id;

          return (
            <div
              key={item.id}
              className="absolute cursor-grab active:cursor-grabbing flex flex-col items-center justify-center transition-transform duration-75 group"
              style={{
                left: `${item.x}px`,
                top: `${item.y}px`,
                width: `${item.width * item.scale}px`,
                height: `${item.depth * item.scale}px`,
                backgroundColor: item.color,
                transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                opacity: 0.9,
                border: isActive
                  ? "3px solid #3b82f6"
                  : "1px solid rgba(0,0,0,0.2)",
                zIndex: isActive ? 10 : 1,
                boxShadow: isActive
                  ? "0 0 0 4px rgba(59, 130, 246, 0.2), 0 10px 15px -3px rgba(0, 0, 0, 0.1)"
                  : "0 4px 6px rgba(0,0,0,0.1)",
                borderRadius:
                  item.type === "Table" && item.width === item.depth
                    ? "50%"
                    : "8px",
              }}
              onPointerDown={(e) => handlePointerDown(e, item)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              {/* Visual Handles for Active State (Affordance) */}
              {isActive && (
                <>
                  <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full" />
                  <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full" />
                  <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full" />
                  <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full" />

                  {/* Rotation Handle */}
                  <div
                    className="absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 bg-white border-2 border-blue-500 rounded-full flex items-center justify-center cursor-alias shadow-md hover:scale-110 hover:bg-blue-50 transition-all z-20"
                    onPointerDown={(e) => handleRotatePointerDown(e, item)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                  >
                    <RotateCw className="w-3.5 h-3.5 text-blue-500" />
                  </div>
                  {/* Connecting Line */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-[2px] h-4 bg-blue-500" />
                </>
              )}

              <span className="text-white text-xs font-bold drop-shadow-md select-none pointer-events-none mix-blend-difference mb-0.5">
                {item.type}
              </span>

              {/* Textual Feedback: Dimension Overlay when Active */}
              {isActive && (
                <span className="text-white text-[10px] bg-slate-800/80 px-1.5 py-0.5 rounded backdrop-blur font-medium drop-shadow select-none pointer-events-none">
                  {Math.round(item.width * item.scale)} x{" "}
                  {Math.round(item.depth * item.scale)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
