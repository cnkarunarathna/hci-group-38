"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useStore, FurnitureItem, RoomConfig } from "@/store/useStore";
import { RotateCw, MoveDiagonal } from "lucide-react";

// Returns the axis-aligned bounding box half-extents of an item, accounting for its rotation.
function getItemAABB(item: FurnitureItem): { halfW: number; halfH: number } {
  const rad = (item.rotation * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(rad));
  const absSin = Math.abs(Math.sin(rad));
  const hw = (item.width * item.scale) / 2;
  const hd = (item.depth * item.scale) / 2;
  return {
    halfW: hw * absCos + hd * absSin,
    halfH: hw * absSin + hd * absCos,
  };
}

// Clamps an item's centre position so it stays fully within the room.
function clampToRoom(
  x: number,
  y: number,
  item: FurnitureItem,
  roomConfig: RoomConfig,
): { x: number; y: number } {
  const { halfW, halfH } = getItemAABB(item);
  const roomW = roomConfig.width;
  const roomH = roomConfig.length;

  let cx = Math.max(halfW, Math.min(roomW - halfW, x));
  let cy = Math.max(halfH, Math.min(roomH - halfH, y));

  // L-shaped room: the top-right quadrant is cut out.
  // clipPath polygon keeps: full left half + bottom-right quadrant.
  if (roomConfig.shape === "l-shaped") {
    const cutX = roomW / 2;
    const cutY = roomH / 2;
    // If the item's AABB overlaps the cut region, push it out by the shortest path.
    if (cx + halfW > cutX && cy - halfH < cutY) {
      const pushLeft = cx + halfW - cutX;
      const pushDown = cutY - (cy - halfH);
      if (pushLeft <= pushDown) {
        cx = cutX - halfW;
      } else {
        cy = cutY + halfH;
      }
    }
  }

  return { x: cx, y: cy };
}

// Returns true if any part of the item's AABB is outside the valid room area.
function isItemOutOfBounds(
  item: FurnitureItem,
  roomConfig: RoomConfig,
): boolean {
  const { halfW, halfH } = getItemAABB(item);
  const roomW = roomConfig.width;
  const roomH = roomConfig.length;

  if (item.x - halfW < 0 || item.x + halfW > roomW) return true;
  if (item.y - halfH < 0 || item.y + halfH > roomH) return true;

  if (roomConfig.shape === "l-shaped") {
    const cutX = roomW / 2;
    const cutY = roomH / 2;
    if (item.x + halfW > cutX && item.y - halfH < cutY) return true;
  }

  return false;
}

export const EditorCanvas = () => {
  const {
    roomConfig,
    furnitureLayout,
    activeItem,
    setActiveItem,
    updateFurniture,
    setRoomConfig,
    canvasZoom: zoom,
    setCanvasZoom: setZoom,
    canvasPan: pan,
    setCanvasPan: setPan,
  } = useStore();
  const canvasRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Viewport State (Zoom & Pan) mapping to Zustand Global Store
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Furniture Drag state
  const [isDragging, setIsDragging] = useState(false);
  const [dragInfo, setDragInfo] = useState<{
    id: string;
    startX: number;
    startY: number;
    initialItemX: number;
    initialItemY: number;
  } | null>(null);

  // Furniture Rotate state
  const [isRotating, setIsRotating] = useState(false);
  const [rotateInfo, setRotateInfo] = useState<{
    id: string;
    startX: number;
    startY: number;
    initialRotation: number;
    centerX: number;
    centerY: number;
  } | null>(null);

  // Room Resize state
  const [isResizingRoom, setIsResizingRoom] = useState(false);
  const [roomResizeStart, setRoomResizeStart] = useState({ x: 0, y: 0 });
  const [initialRoomSize, setInitialRoomSize] = useState({
    width: 0,
    length: 0,
  });

  // Handle Zoom (Wheel event on container)
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();

    const zoomSensitivity = 0.005;
    const zoomDelta = -e.deltaY * zoomSensitivity;

    setZoom((prevZoom) => {
      const newZoom = Math.min(Math.max(0.1, prevZoom + zoomDelta), 5); // Limit zoom between 0.1x and 5x
      return newZoom;
    });
  }, []);

  // Attach wheel listener non-passively to prevent default scrolling
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
    }
    return () => {
      if (container) {
        container.removeEventListener("wheel", handleWheel);
      }
    };
  }, [handleWheel]);

  // Handle Container Pointer Events (for panning)
  const handleContainerPointerDown = (e: React.PointerEvent) => {
    // Only pan if clicking directly on the container or canvas background
    if (
      e.target === e.currentTarget ||
      (e.target as HTMLElement).getAttribute("data-canvas-bg")
    ) {
      setIsPanning(true);
      setActiveItem(null); // Deselect active item when clicking background
      setPanStart({ x: e.clientX, y: e.clientY });
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handleContainerPointerMove = (e: React.PointerEvent) => {
    if (isPanning) {
      const deltaX = e.clientX - panStart.x;
      const deltaY = e.clientY - panStart.y;

      setPan((prev) => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY,
      }));
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleContainerPointerUp = (e: React.PointerEvent) => {
    if (isPanning) {
      setIsPanning(false);
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    }
  };

  // Handle Furniture Pointer Events
  const handlePointerDown = (e: React.PointerEvent, item: FurnitureItem) => {
    e.stopPropagation(); // Prevent panning
    setActiveItem(item.id);
    setIsDragging(true);
    setDragInfo({
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      initialItemX: item.x,
      initialItemY: item.y,
    });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleRotatePointerDown = (
    e: React.PointerEvent,
    item: FurnitureItem,
  ) => {
    e.stopPropagation(); // Prevent panning
    setActiveItem(item.id);
    setIsRotating(true);

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (canvasRect) {
      // Adjusted center calculation taking zoom into account implicitly via bounding client rect
      const centerX = canvasRect.left + item.x * zoom;
      const centerY = canvasRect.top + item.y * zoom;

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

  // Handle Room Resize Pointer Events
  const handleRoomResizePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation(); // Prevent panning
    setIsResizingRoom(true);
    setRoomResizeStart({ x: e.clientX, y: e.clientY });
    setInitialRoomSize({ width: roomConfig.width, length: roomConfig.length });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging && dragInfo) {
      // Calculate delta and adjust for zoom
      const deltaX = (e.clientX - dragInfo.startX) / zoom;
      const deltaY = (e.clientY - dragInfo.startY) / zoom;

      const rawX = dragInfo.initialItemX + deltaX;
      const rawY = dragInfo.initialItemY + deltaY;

      // Clamp position to room boundaries (accounts for item AABB + rotation)
      const draggedItem = furnitureLayout.find((i) => i.id === dragInfo.id);
      const { x: clampedX, y: clampedY } = draggedItem
        ? clampToRoom(rawX, rawY, draggedItem, roomConfig)
        : { x: rawX, y: rawY };

      updateFurniture(dragInfo.id, { x: clampedX, y: clampedY });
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
    } else if (isResizingRoom) {
      // Calculate delta and adjust for zoom
      const deltaX = (e.clientX - roomResizeStart.x) / zoom;
      const deltaY = (e.clientY - roomResizeStart.y) / zoom;

      const newWidth = Math.max(100, initialRoomSize.width + deltaX); // Min 100cm
      const newLength = Math.max(100, initialRoomSize.length + deltaY); // Min 100cm

      setRoomConfig({
        width: newWidth,
        length: newLength,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      setDragInfo(null);
    }
    if (isRotating) {
      setIsRotating(false);
      setRotateInfo(null);
    }
    if (isResizingRoom) {
      setIsResizingRoom(false);
    }
    if (e.pointerId) {
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch (err) {
        // Ignore release capture errors
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden border border-slate-300 rounded shadow-inner flex items-center justify-center ${isPanning ? "cursor-grabbing" : "cursor-grab"} bg-slate-100/50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-size-[24px_24px]`}
      onPointerDown={handleContainerPointerDown}
      onPointerMove={(e) => {
        handleContainerPointerMove(e);
        handlePointerMove(e); // Also handle furniture/resize movements tracking
      }}
      onPointerUp={(e) => {
        handleContainerPointerUp(e);
        handlePointerUp(e);
      }}
      onPointerCancel={(e) => {
        handleContainerPointerUp(e);
        handlePointerUp(e);
      }}
    >
      {/* Zoom/Pan controls overlay */}
      <div className="absolute bottom-4 right-4 z-20 flex gap-2 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-md border border-slate-200">
        <button
          className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded"
          onClick={() => setZoom((z) => Math.max(0.1, z - 0.1))}
        >
          -
        </button>
        <span className="text-xs font-mono flex items-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded"
          onClick={() => setZoom((z) => Math.min(5, z + 0.1))}
        >
          +
        </button>
        <button
          className="px-2 text-xs font-medium text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded border-l border-slate-200 ml-1 pl-3"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
        >
          Reset
        </button>
      </div>

      {/* Transform Wrapper for Pan and Zoom */}
      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transition: isPanning ? "none" : "transform 0.1s ease-out",
          transformOrigin: "center center",
        }}
        className="relative flex items-center justify-center"
      >
        {/* Container that represents the room itself, centered */}
        <div
          ref={canvasRef}
          data-canvas-bg="true"
          className="relative bg-white shadow-xl transition-all"
          style={{
            width: `${roomConfig.width}px`,
            height: `${roomConfig.length}px`,
            backgroundColor: roomConfig.colorScheme,
            backgroundImage:
              "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
            backgroundSize: "50px 50px", // Grid size 50cm
            clipPath:
              roomConfig.shape === "l-shaped"
                ? "polygon(0% 0%, 50% 0%, 50% 50%, 100% 50%, 100% 100%, 0% 100%)"
                : "none",
          }}
        >
          {furnitureLayout.map((item) => {
            const isActive = activeItem === item.id;
            const outOfBounds = isItemOutOfBounds(item, roomConfig);

            return (
              <div
                key={item.id}
                className={`absolute ${isActive && !isDragging && !isRotating ? "cursor-grab active:cursor-grabbing" : isDragging ? "cursor-grabbing" : "cursor-pointer"} flex flex-col items-center justify-center transition-transform duration-75 group`}
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  width: `${item.width * item.scale}px`,
                  height: `${item.depth * item.scale}px`,
                  backgroundColor: item.color,
                  transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                  opacity: outOfBounds ? 0.6 : 0.9,
                  border: isActive
                    ? `3px solid ${outOfBounds ? "#ef4444" : "#3b82f6"}`
                    : outOfBounds
                      ? "2px solid #ef4444"
                      : "1px solid rgba(0,0,0,0.2)",
                  zIndex: isActive ? 10 : 1,
                  boxShadow: isActive
                    ? outOfBounds
                      ? "0 0 0 4px rgba(239, 68, 68, 0.2), 0 10px 15px -3px rgba(0, 0, 0, 0.1)"
                      : "0 0 0 4px rgba(59, 130, 246, 0.2), 0 10px 15px -3px rgba(0, 0, 0, 0.1)"
                    : "0 4px 6px rgba(0,0,0,0.1)",
                  borderRadius:
                    item.type === "Table" && item.width === item.depth
                      ? "50%"
                      : "8px",
                }}
                onPointerDown={(e) => handlePointerDown(e, item)}
              >
                {/* Visual Handles for Active State (Affordance) */}
                {isActive && (
                  <>
                    {/* Scale Independent Handles using inverse zoom to keep them same visual size */}
                    <div
                      className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full"
                      style={{ transform: `scale(${1 / zoom})` }}
                    />
                    <div
                      className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full"
                      style={{ transform: `scale(${1 / zoom})` }}
                    />
                    <div
                      className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full"
                      style={{ transform: `scale(${1 / zoom})` }}
                    />
                    <div
                      className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full"
                      style={{ transform: `scale(${1 / zoom})` }}
                    />

                    {/* Rotation Handle */}
                    <div
                      className="absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 bg-white border-2 border-blue-500 rounded-full flex items-center justify-center cursor-alias shadow-md hover:bg-blue-50 z-20 pointer-events-auto"
                      style={{
                        transform: `translateX(-50%) scale(${1 / zoom})`,
                        transformOrigin: "center",
                      }}
                      onPointerDown={(e) => handleRotatePointerDown(e, item)}
                    >
                      <RotateCw className="w-3.5 h-3.5 text-blue-500" />
                    </div>
                    {/* Connecting Line */}
                    <div
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-8 bg-blue-500 origin-bottom"
                      style={{
                        transform: `translateX(-50%) translateY(-100%) scaleY(${1 / zoom}) scaleX(${1 / zoom})`,
                      }}
                    />
                  </>
                )}

                <span
                  className="text-white text-xs font-bold drop-shadow-md select-none pointer-events-none mix-blend-difference mb-0.5"
                  style={{
                    transform: `scale(${Math.min(1, 1 / Math.max(0.5, zoom))})`,
                  }}
                >
                  {item.type}
                </span>

                {/* Textual Feedback: Dimension Overlay when Active */}
                {isActive && (
                  <span
                    className="text-white text-[10px] bg-slate-800/80 px-1.5 py-0.5 rounded backdrop-blur font-medium drop-shadow select-none pointer-events-none"
                    style={{ transform: `scale(${1 / Math.max(0.5, zoom)})` }}
                  >
                    {Math.round(item.width * item.scale)} x{" "}
                    {Math.round(item.depth * item.scale)}
                  </span>
                )}

                {/* Out-of-bounds warning badge */}
                {outOfBounds && (
                  <span
                    className="absolute -top-5 left-1/2 text-[10px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded shadow select-none pointer-events-none whitespace-nowrap"
                    style={{
                      transform: `translateX(-50%) scale(${1 / Math.max(0.5, zoom)})`,
                      transformOrigin: "bottom center",
                    }}
                  >
                    Out of bounds
                  </span>
                )}
              </div>
            );
          })}

          {/* Room Resize Handle (Bottom Right Corner) */}
          <div
            className="absolute -bottom-3 -right-3 w-6 h-6 bg-white border-2 border-slate-400 rounded-full flex items-center justify-center cursor-nwse-resize shadow-md hover:scale-110 hover:border-blue-500 hover:text-blue-500 transition-colors z-20"
            style={{ transform: `scale(${1 / zoom})` }}
            onPointerDown={handleRoomResizePointerDown}
            title="Drag to resize room"
          >
            <MoveDiagonal className="w-3.5 h-3.5 text-slate-400 inherit-text-color" />
          </div>

          {/* Room Dimensions Display */}
          <div
            className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-slate-500 text-xs font-mono font-medium whitespace-nowrap"
            style={{
              transform: `scale(${1 / zoom})`,
              transformOrigin: "top center",
            }}
          >
            W: {(roomConfig.width / 100).toFixed(2)}m × L:{" "}
            {(roomConfig.length / 100).toFixed(2)}m
          </div>
        </div>
      </div>
    </div>
  );
};
