"use client";

import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useStore, FurnitureItem, RoomNode } from "@/store/useStore";
import { RotateCw, MoveDiagonal, DoorOpen, Trash2 } from "lucide-react";
import {
  clampItemToRooms,
  getContainingRoomId,
  getFloorPlanBounds,
  getItemAABB,
  isItemOutOfRoomBounds,
} from "@/lib/floorplan";

function getRoomClipPath(room: RoomNode) {
  return room.shape === "l-shaped"
    ? "polygon(0% 0%, 50% 0%, 50% 50%, 100% 50%, 100% 100%, 0% 100%)"
    : "none";
}

export const EditorCanvas = () => {
  const {
    rooms,
    doorOpenings,
    furnitureLayout,
    activeItem,
    activeRoomId,
    setActiveItem,
    setActiveRoom,
    updateFurniture,
    removeFurniture,
    removeRoom,
    setRoomConfig,
    canvasZoom: zoom,
    setCanvasZoom: setZoom,
    canvasPan: pan,
    setCanvasPan: setPan,
  } = useStore();
  const canvasRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragInfo, setDragInfo] = useState<{
    id: string;
    startX: number;
    startY: number;
    initialItemX: number;
    initialItemY: number;
    containingRoomId: string | null;
  } | null>(null);
  const [isRotating, setIsRotating] = useState(false);
  const [rotateInfo, setRotateInfo] = useState<{
    id: string;
    startX: number;
    startY: number;
    initialRotation: number;
    centerX: number;
    centerY: number;
  } | null>(null);
  const [isResizingRoom, setIsResizingRoom] = useState(false);
  const [roomResizeStart, setRoomResizeStart] = useState({ x: 0, y: 0 });
  const [initialRoomSize, setInitialRoomSize] = useState({
    width: 0,
    length: 0,
  });

  const floorBounds = useMemo(() => getFloorPlanBounds(rooms), [rooms]);
  const activeRoom =
    rooms.find((room) => room.id === activeRoomId) ?? rooms[0] ?? null;

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();

      const zoomSensitivity = 0.005;
      const zoomDelta = -e.deltaY * zoomSensitivity;
      setZoom((prevZoom) => Math.min(Math.max(0.1, prevZoom + zoomDelta), 5));
    },
    [setZoom],
  );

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

  const handleContainerPointerDown = (e: React.PointerEvent) => {
    if (
      e.target === e.currentTarget ||
      (e.target as HTMLElement).getAttribute("data-canvas-bg")
    ) {
      setIsPanning(true);
      setActiveItem(null);
      setPanStart({ x: e.clientX, y: e.clientY });
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handleContainerPointerMove = (e: React.PointerEvent) => {
    if (!isPanning) {
      return;
    }

    const deltaX = e.clientX - panStart.x;
    const deltaY = e.clientY - panStart.y;

    setPan((prev) => ({
      x: prev.x + deltaX,
      y: prev.y + deltaY,
    }));
    setPanStart({ x: e.clientX, y: e.clientY });
  };

  const handleContainerPointerUp = (e: React.PointerEvent) => {
    if (isPanning) {
      setIsPanning(false);
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    }
  };

  const handlePointerDown = (e: React.PointerEvent, item: FurnitureItem) => {
    e.stopPropagation();
    setActiveItem(item.id);
    setActiveRoom(getContainingRoomId(item, rooms));
    setIsDragging(true);
    setDragInfo({
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      initialItemX: item.x,
      initialItemY: item.y,
      containingRoomId: getContainingRoomId(item, rooms),
    });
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
      const centerX = canvasRect.left + (item.x - floorBounds.minX) * zoom;
      const centerY = canvasRect.top + (item.y - floorBounds.minY) * zoom;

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

  const handleRoomResizePointerDown = (e: React.PointerEvent) => {
    if (!activeRoom) {
      return;
    }

    e.stopPropagation();
    setIsResizingRoom(true);
    setRoomResizeStart({ x: e.clientX, y: e.clientY });
    setInitialRoomSize({ width: activeRoom.width, length: activeRoom.length });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging && dragInfo) {
      const deltaX = (e.clientX - dragInfo.startX) / zoom;
      const deltaY = (e.clientY - dragInfo.startY) / zoom;
      const rawX = dragInfo.initialItemX + deltaX;
      const rawY = dragInfo.initialItemY + deltaY;
      const draggedItem = furnitureLayout.find(
        (item) => item.id === dragInfo.id,
      );

      const { x: clampedX, y: clampedY } = draggedItem
        ? clampItemToRooms(
            rawX,
            rawY,
            draggedItem,
            rooms,
            dragInfo.containingRoomId ?? undefined,
          )
        : { x: rawX, y: rawY };

      updateFurniture(dragInfo.id, { x: clampedX, y: clampedY });
      return;
    }

    if (isRotating && rotateInfo) {
      const dx1 = rotateInfo.startX - rotateInfo.centerX;
      const dy1 = rotateInfo.startY - rotateInfo.centerY;
      const startAngle = Math.atan2(dy1, dx1);

      const dx2 = e.clientX - rotateInfo.centerX;
      const dy2 = e.clientY - rotateInfo.centerY;
      const currentAngle = Math.atan2(dy2, dx2);
      const deltaAngle = (currentAngle - startAngle) * (180 / Math.PI);

      let newRotation = (rotateInfo.initialRotation + deltaAngle) % 360;
      if (newRotation < 0) newRotation += 360;
      updateFurniture(rotateInfo.id, { rotation: newRotation });
      return;
    }

    if (isResizingRoom && activeRoom) {
      const deltaX = (e.clientX - roomResizeStart.x) / zoom;
      const deltaY = (e.clientY - roomResizeStart.y) / zoom;
      setRoomConfig({
        width: Math.max(100, initialRoomSize.width + deltaX),
        length: Math.max(100, initialRoomSize.length + deltaY),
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
      } catch {
        // Ignore pointer capture release failures.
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
        handlePointerMove(e);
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
      <div className="absolute bottom-4 right-4 z-20 flex gap-2 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-md border border-slate-200">
        <button
          className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded"
          onClick={() => setZoom((value) => Math.max(0.1, value - 0.1))}
        >
          -
        </button>
        <span className="text-xs font-mono flex items-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded"
          onClick={() => setZoom((value) => Math.min(5, value + 0.1))}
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

      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transition: isPanning ? "none" : "transform 0.1s ease-out",
          transformOrigin: "center center",
        }}
        className="relative flex items-center justify-center"
      >
        <div
          ref={canvasRef}
          data-canvas-bg="true"
          className="relative bg-transparent transition-all"
          style={{
            width: `${floorBounds.width}px`,
            height: `${floorBounds.height}px`,
          }}
        >
          {rooms.map((room) => {
            const isActiveRoom = room.id === activeRoomId;

            return (
              <div
                key={room.id}
                className="absolute shadow-xl transition-all"
                style={{
                  left: `${room.x - floorBounds.minX}px`,
                  top: `${room.y - floorBounds.minY}px`,
                  width: `${room.width}px`,
                  height: `${room.length}px`,
                  backgroundColor: room.colorScheme,
                  backgroundImage:
                    "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
                  backgroundSize: "50px 50px",
                  clipPath: getRoomClipPath(room),
                  outline: isActiveRoom
                    ? "3px solid #2563eb"
                    : `2px solid ${room.wallColor}`,
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setActiveRoom(room.id);
                }}
              >
                <div className="absolute top-2 left-2 px-2 py-1 rounded bg-white/80 border border-slate-200 text-[10px] font-semibold uppercase tracking-wide text-slate-600 shadow-sm">
                  {room.name}
                </div>
              </div>
            );
          })}

          {doorOpenings.map((door) => (
            <div
              key={door.id}
              className="absolute z-20 pointer-events-none"
              style={{
                left:
                  door.orientation === "vertical"
                    ? `${door.x - floorBounds.minX - 8}px`
                    : `${door.x - floorBounds.minX - door.width / 2}px`,
                top:
                  door.orientation === "vertical"
                    ? `${door.y - floorBounds.minY - door.width / 2}px`
                    : `${door.y - floorBounds.minY - 8}px`,
                width:
                  door.orientation === "vertical" ? "16px" : `${door.width}px`,
                height:
                  door.orientation === "vertical" ? `${door.width}px` : "16px",
              }}
            >
              <div className="w-full h-full rounded-full border-2 border-amber-600/80 bg-white/90 shadow-sm flex items-center justify-center text-amber-700">
                <DoorOpen className="w-3 h-3" />
              </div>
            </div>
          ))}

          {furnitureLayout.map((item) => {
            const isActive = activeItem === item.id;
            const outOfBounds = isItemOutOfRoomBounds(item, rooms);

            return (
              <div
                key={item.id}
                className={`absolute ${isActive && !isDragging && !isRotating ? "cursor-grab active:cursor-grabbing" : isDragging ? "cursor-grabbing" : "cursor-pointer"} flex flex-col items-center justify-center transition-transform duration-75 group`}
                style={{
                  left: `${item.x - floorBounds.minX}px`,
                  top: `${item.y - floorBounds.minY}px`,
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
                {isActive && (
                  <>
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
                    <div
                      className="absolute -top-8 right-0 w-6 h-6 bg-white border-2 border-red-400 rounded-full flex items-center justify-center cursor-pointer shadow-md hover:bg-red-50 z-20 pointer-events-auto"
                      style={{
                        transform: `scale(${1 / zoom})`,
                        transformOrigin: "center",
                      }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        removeFurniture(item.id);
                        setActiveItem(null);
                      }}
                      title="Delete item (Del)"
                    >
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </div>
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

                {isActive && (
                  <span
                    className="text-white text-[10px] bg-slate-800/80 px-1.5 py-0.5 rounded backdrop-blur font-medium drop-shadow select-none pointer-events-none"
                    style={{ transform: `scale(${1 / Math.max(0.5, zoom)})` }}
                  >
                    {Math.round(item.width * item.scale)} x{" "}
                    {Math.round(item.depth * item.scale)}
                  </span>
                )}

                {outOfBounds && (
                  <span
                    className="absolute -top-5 left-1/2 text-[10px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded shadow select-none pointer-events-none whitespace-nowrap"
                    style={{
                      transform: `translateX(-50%) scale(${1 / Math.max(0.5, zoom)})`,
                      transformOrigin: "bottom center",
                    }}
                  >
                    Outside rooms
                  </span>
                )}
              </div>
            );
          })}

          {activeRoom && (
            <>
              <div
                className="absolute w-6 h-6 bg-white border-2 border-slate-400 rounded-full flex items-center justify-center cursor-nwse-resize shadow-md hover:scale-110 hover:border-blue-500 hover:text-blue-500 transition-colors z-20"
                style={{
                  left: `${activeRoom.x - floorBounds.minX + activeRoom.width - 12}px`,
                  top: `${activeRoom.y - floorBounds.minY + activeRoom.length - 12}px`,
                  transform: `scale(${1 / zoom})`,
                }}
                onPointerDown={handleRoomResizePointerDown}
                title="Drag to resize selected room"
              >
                <MoveDiagonal className="w-3.5 h-3.5 text-slate-400 inherit-text-color" />
              </div>

              <div
                className="absolute text-slate-500 text-xs font-mono font-medium whitespace-nowrap"
                style={{
                  left: `${activeRoom.x - floorBounds.minX + activeRoom.width / 2}px`,
                  top: `${activeRoom.y - floorBounds.minY + activeRoom.length + 10}px`,
                  transform: `translateX(-50%) scale(${1 / zoom})`,
                  transformOrigin: "top center",
                }}
              >
                {activeRoom.name}: {(activeRoom.width / 100).toFixed(2)}m ×{" "}
                {(activeRoom.length / 100).toFixed(2)}m
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
