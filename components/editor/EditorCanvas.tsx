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

type ContextMenuState = {
  x: number;
  y: number;
  maxHeight: number;
  target:
    | { kind: "canvas" }
    | { kind: "room"; roomId: string }
    | { kind: "item"; itemId: string };
};

export const EditorCanvas = () => {
  const {
    rooms,
    doorOpenings,
    furnitureLayout,
    activeItem,
    activeRoomId,
    history,
    historyIndex,
    setActiveItem,
    setActiveRoom,
    updateFurniture,
    updateRoom,
    addFurniture,
    addAdjacentRoom,
    removeFurniture,
    removeRoom,
    setRoomConfig,
    undo,
    redo,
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
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  const floorBounds = useMemo(() => getFloorPlanBounds(rooms), [rooms]);
  const activeRoom =
    rooms.find((room) => room.id === activeRoomId) ?? rooms[0] ?? null;

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if ((e.target as HTMLElement)?.closest('[data-context-menu="true"]')) {
        return;
      }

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

  useEffect(() => {
    if (!contextMenu) {
      return;
    }

    const handleClose = () => setContextMenu(null);
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setContextMenu(null);
      }
    };

    window.addEventListener("pointerdown", handleClose);
    window.addEventListener("resize", handleClose);
    window.addEventListener("blur", handleClose);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("pointerdown", handleClose);
      window.removeEventListener("resize", handleClose);
      window.removeEventListener("blur", handleClose);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [contextMenu]);

  const openContextMenu = (
    e: React.MouseEvent,
    target: ContextMenuState["target"],
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) {
      return;
    }

    const menuWidth = 240;
    const preferredMenuHeight = 520;
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    const maxX = Math.max(8, rect.width - menuWidth - 8);

    const spaceAbove = Math.max(0, rawY - 8);
    const spaceBelow = Math.max(0, rect.height - rawY - 8);
    const useBelow =
      spaceBelow >= preferredMenuHeight || spaceBelow >= spaceAbove;
    const availableHeight = useBelow ? spaceBelow : spaceAbove;
    const maxHeight = Math.max(
      180,
      Math.min(preferredMenuHeight, availableHeight),
    );

    const idealY = useBelow ? rawY : rawY - maxHeight;
    const maxY = Math.max(8, rect.height - maxHeight - 8);

    setContextMenu({
      x: Math.min(Math.max(8, rawX), maxX),
      y: Math.min(Math.max(8, idealY), maxY),
      maxHeight,
      target,
    });
  };

  const rotateItemBy = (itemId: string, degrees: number) => {
    const item = furnitureLayout.find((candidate) => candidate.id === itemId);
    if (!item) {
      return;
    }

    let nextRotation = (item.rotation + degrees) % 360;
    if (nextRotation < 0) {
      nextRotation += 360;
    }
    updateFurniture(itemId, { rotation: nextRotation });
  };

  const duplicateItem = (itemId: string) => {
    const source = furnitureLayout.find((candidate) => candidate.id === itemId);
    if (!source) {
      return;
    }

    const containingRoomId = getContainingRoomId(source, rooms);
    const { x, y } = clampItemToRooms(
      source.x + 30,
      source.y + 30,
      source,
      rooms,
      containingRoomId ?? undefined,
    );

    addFurniture({
      ...source,
      x,
      y,
    });
  };

  const nudgeItem = (itemId: string, deltaX: number, deltaY: number) => {
    const source = furnitureLayout.find((candidate) => candidate.id === itemId);
    if (!source) {
      return;
    }

    const containingRoomId = getContainingRoomId(source, rooms);
    const { x, y } = clampItemToRooms(
      source.x + deltaX,
      source.y + deltaY,
      source,
      rooms,
      containingRoomId ?? undefined,
    );

    updateFurniture(itemId, { x, y });
  };

  const scaleItemBy = (itemId: string, factor: number) => {
    const source = furnitureLayout.find((candidate) => candidate.id === itemId);
    if (!source) {
      return;
    }

    updateFurniture(itemId, {
      scale: Math.min(3, Math.max(0.25, source.scale * factor)),
    });
  };

  const centerItemInRoom = (itemId: string) => {
    const source = furnitureLayout.find((candidate) => candidate.id === itemId);
    if (!source) {
      return;
    }

    const roomId = getContainingRoomId(source, rooms);
    const room = roomId
      ? rooms.find((candidate) => candidate.id === roomId)
      : activeRoom;
    if (!room) {
      return;
    }

    const { x, y } = clampItemToRooms(
      room.x + room.width / 2,
      room.y + room.length / 2,
      source,
      rooms,
      room.id,
    );

    updateFurniture(itemId, { x, y });
    setActiveRoom(room.id);
  };

  const addRoomNextTo = (
    roomId: string,
    side: "left" | "right" | "top" | "bottom",
  ) => {
    setActiveRoom(roomId);
    addAdjacentRoom(side);
  };

  const resizeRoomBy = (roomId: string, factor: number) => {
    const room = rooms.find((candidate) => candidate.id === roomId);
    if (!room) {
      return;
    }

    updateRoom(roomId, {
      width: Math.max(100, room.width * factor),
      length: Math.max(100, room.length * factor),
    });
  };

  const fitViewToFloorPlan = () => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const padding = 80;
    const fitZoom = Math.min(
      (rect.width - padding) / Math.max(1, floorBounds.width),
      (rect.height - padding) / Math.max(1, floorBounds.height),
    );

    setZoom(Math.min(5, Math.max(0.1, fitZoom)));
    setPan({ x: 0, y: 0 });
  };

  const centerViewOnRoom = (roomId: string) => {
    const room = rooms.find((candidate) => candidate.id === roomId);
    if (!room) {
      return;
    }

    const roomCenterX = room.x - floorBounds.minX + room.width / 2;
    const roomCenterY = room.y - floorBounds.minY + room.length / 2;
    const floorCenterX = floorBounds.width / 2;
    const floorCenterY = floorBounds.height / 2;

    setPan({
      x: -(roomCenterX - floorCenterX) * zoom,
      y: -(roomCenterY - floorCenterY) * zoom,
    });
    setActiveRoom(roomId);
  };

  const handleContextAction = (action: () => void) => {
    action();
    setContextMenu(null);
  };

  const handleContainerPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) {
      return;
    }

    setContextMenu(null);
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
    if (e.button !== 0) {
      return;
    }

    e.stopPropagation();
    setContextMenu(null);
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
    if (e.button !== 0) {
      return;
    }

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

    if (e.button !== 0) {
      return;
    }

    e.stopPropagation();
    setContextMenu(null);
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

  const itemMenuTarget =
    contextMenu?.target.kind === "item" ? contextMenu.target : null;
  const roomMenuTarget =
    contextMenu?.target.kind === "room" ? contextMenu.target : null;
  const isCanvasMenu = contextMenu?.target.kind === "canvas";
  const canUndo = historyIndex >= 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden border border-slate-300 rounded shadow-inner flex items-center justify-center ${isPanning ? "cursor-grabbing" : "cursor-grab"} bg-slate-100/50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-size-[24px_24px]`}
      onPointerDown={handleContainerPointerDown}
      onContextMenu={(e) => openContextMenu(e, { kind: "canvas" })}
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
                  if (e.button !== 0) {
                    return;
                  }

                  e.stopPropagation();
                  setContextMenu(null);
                  setActiveRoom(room.id);
                }}
                onContextMenu={(e) => {
                  setActiveRoom(room.id);
                  openContextMenu(e, { kind: "room", roomId: room.id });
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
                onContextMenu={(e) => {
                  setActiveItem(item.id);
                  setActiveRoom(getContainingRoomId(item, rooms));
                  openContextMenu(e, { kind: "item", itemId: item.id });
                }}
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

      {contextMenu && (
        <div
          data-context-menu="true"
          className="absolute z-50 min-w-55 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white/95 shadow-xl backdrop-blur p-1"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
            maxHeight: `${contextMenu.maxHeight}px`,
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
        >
          {itemMenuTarget && (
            <>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    setActiveItem(itemMenuTarget.itemId),
                  )
                }
              >
                Select item
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    rotateItemBy(itemMenuTarget.itemId, 15),
                  )
                }
              >
                Rotate 15° clockwise
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    rotateItemBy(itemMenuTarget.itemId, -15),
                  )
                }
              >
                Rotate 15° counter-clockwise
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    updateFurniture(itemMenuTarget.itemId, { rotation: 0 }),
                  )
                }
              >
                Reset rotation
              </button>
              <div className="my-1 h-px bg-slate-200" />
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    nudgeItem(itemMenuTarget.itemId, 0, -10),
                  )
                }
              >
                Nudge up
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    nudgeItem(itemMenuTarget.itemId, 0, 10),
                  )
                }
              >
                Nudge down
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    nudgeItem(itemMenuTarget.itemId, -10, 0),
                  )
                }
              >
                Nudge left
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    nudgeItem(itemMenuTarget.itemId, 10, 0),
                  )
                }
              >
                Nudge right
              </button>
              <div className="my-1 h-px bg-slate-200" />
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    scaleItemBy(itemMenuTarget.itemId, 1.1),
                  )
                }
              >
                Scale up 10%
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    scaleItemBy(itemMenuTarget.itemId, 0.9),
                  )
                }
              >
                Scale down 10%
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    centerItemInRoom(itemMenuTarget.itemId),
                  )
                }
              >
                Center item in room
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    duplicateItem(itemMenuTarget.itemId),
                  )
                }
              >
                Duplicate item
              </button>
              <div className="my-1 h-px bg-slate-200" />
              <button
                className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
                onClick={() =>
                  handleContextAction(() => {
                    removeFurniture(itemMenuTarget.itemId);
                    setActiveItem(null);
                  })
                }
              >
                Delete item
              </button>
            </>
          )}

          {roomMenuTarget && (
            <>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    setActiveRoom(roomMenuTarget.roomId),
                  )
                }
              >
                Select room
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    centerViewOnRoom(roomMenuTarget.roomId),
                  )
                }
              >
                Center view on room
              </button>
              <div className="my-1 h-px bg-slate-200" />
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    resizeRoomBy(roomMenuTarget.roomId, 1.1),
                  )
                }
              >
                Increase room size 10%
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    resizeRoomBy(roomMenuTarget.roomId, 0.9),
                  )
                }
              >
                Decrease room size 10%
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() => {
                    const room = rooms.find(
                      (candidate) => candidate.id === roomMenuTarget.roomId,
                    );
                    if (!room) {
                      return;
                    }
                    const squareSize = Math.max(room.width, room.length);
                    updateRoom(roomMenuTarget.roomId, {
                      width: squareSize,
                      length: squareSize,
                    });
                  })
                }
              >
                Make room square
              </button>
              <div className="my-1 h-px bg-slate-200" />
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    addRoomNextTo(roomMenuTarget.roomId, "left"),
                  )
                }
              >
                Add adjacent room to left
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    addRoomNextTo(roomMenuTarget.roomId, "right"),
                  )
                }
              >
                Add adjacent room to right
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    addRoomNextTo(roomMenuTarget.roomId, "top"),
                  )
                }
              >
                Add adjacent room above
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    addRoomNextTo(roomMenuTarget.roomId, "bottom"),
                  )
                }
              >
                Add adjacent room below
              </button>
              {rooms.length > 1 && (
                <>
                  <div className="my-1 h-px bg-slate-200" />
                  <button
                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
                    onClick={() =>
                      handleContextAction(() =>
                        removeRoom(roomMenuTarget.roomId),
                      )
                    }
                  >
                    Delete room
                  </button>
                </>
              )}
            </>
          )}

          {isCanvasMenu && (
            <>
              <button
                className={`w-full text-left px-3 py-2 text-sm rounded ${canUndo ? "text-slate-700 hover:bg-slate-100" : "text-slate-400 cursor-not-allowed"}`}
                onClick={() => canUndo && handleContextAction(undo)}
                disabled={!canUndo}
              >
                Undo
              </button>
              <button
                className={`w-full text-left px-3 py-2 text-sm rounded ${canRedo ? "text-slate-700 hover:bg-slate-100" : "text-slate-400 cursor-not-allowed"}`}
                onClick={() => canRedo && handleContextAction(redo)}
                disabled={!canRedo}
              >
                Redo
              </button>
              <div className="my-1 h-px bg-slate-200" />
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() => {
                    setActiveItem(null);
                    setActiveRoom(null);
                  })
                }
              >
                Clear selection
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    setZoom((value) => Math.min(5, value + 0.2)),
                  )
                }
              >
                Zoom in
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() =>
                    setZoom((value) => Math.max(0.1, value - 0.2)),
                  )
                }
              >
                Zoom out
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() => handleContextAction(fitViewToFloorPlan)}
              >
                Fit all rooms in view
              </button>
              <button
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
                onClick={() =>
                  handleContextAction(() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  })
                }
              >
                Reset view
              </button>
              {activeItem && (
                <>
                  <div className="my-1 h-px bg-slate-200" />
                  <button
                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
                    onClick={() =>
                      handleContextAction(() => {
                        removeFurniture(activeItem);
                        setActiveItem(null);
                      })
                    }
                  >
                    Delete selected item
                  </button>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
