import { create } from "zustand";
import {
  buildDoorBetweenRooms,
  createAdjacentRoom,
  getFloorPlanBounds,
  getRoomRect,
  hasDoorBetweenRooms,
  type RoomAttachSide,
} from "@/lib/floorplan";

export type RoomShape = "rectangular" | "square" | "l-shaped";

export interface RoomConfig {
  width: number; // in units (e.g., meters)
  length: number;
  shape: RoomShape; // Room shape
  colorScheme: string; // Floor color
  wallColor: string; // Wall color
  shading: "standard" | "flat" | "wireframe";
}

export type ShadingType = "standard" | "flat" | "wireframe";

export interface RoomNode {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  length: number;
  shape: RoomShape;
  colorScheme: string;
  wallColor: string;
  shading: ShadingType;
}

export interface DoorOpening {
  id: string;
  roomAId: string;
  roomBId: string;
  orientation: "vertical" | "horizontal";
  x: number;
  y: number;
  width: number;
}

export interface FurnitureItem {
  id: string;
  type: string; // 'Chair', 'Table', 'Sofa', 'Bed', etc.
  modelPath?: string; // optional GLB path or full S3 GLTF URL
  x: number; // position X in 2D
  y: number; // position Y in 2D
  rotation: number; // in degrees
  scale: number; // uniform scale
  color: string;
  width: number; // base dimension
  depth: number; // base dimension
  height: number; // base dimension
  shading: ShadingType;
  textured?: boolean; // true = model has baked PBR textures, skip colour override
  // Per-slot texture overrides for PBR models. Each value is a proxied URL.
  // When set, the corresponding material slot is replaced via TextureLoader.
  overrideTextures?: {
    diffuse?: string;
    normal?: string;
    arm?: string;
  };
  // Slug of the polyhaven model whose texture set is currently applied as a preset.
  // undefined = original GLTF textures, any slug string = cross-model texture swap.
  texturePresetSlug?: string;
}

interface EditorState {
  roomConfig: RoomConfig;
  rooms: RoomNode[];
  doorOpenings: DoorOpening[];
  furnitureLayout: FurnitureItem[];
  activeItem: string | null;
  activeRoomId: string | null;
  history: { furnitureLayout: FurnitureItem[] }[];
  historyIndex: number;

  // Canvas Viewport State
  canvasZoom: number;
  canvasPan: { x: number; y: number };

  // Actions
  setRoomConfig: (config: Partial<RoomConfig>) => void;
  setRooms: (rooms: RoomNode[]) => void;
  updateRoom: (id: string, updates: Partial<RoomNode>) => void;
  addAdjacentRoom: (side: RoomAttachSide) => void;
  removeRoom: (id: string) => void;
  setActiveRoom: (id: string | null) => void;
  addDoorBetweenRooms: (roomAId: string, roomBId: string) => void;
  removeDoor: (id: string) => void;
  addFurniture: (item: Omit<FurnitureItem, "id">) => void;
  updateFurniture: (id: string, updates: Partial<FurnitureItem>) => void;
  removeFurniture: (id: string) => void;
  setActiveItem: (id: string | null) => void;
  setCanvasZoom: (zoom: number | ((prev: number) => number)) => void;
  setCanvasPan: (
    pan:
      | { x: number; y: number }
      | ((prev: { x: number; y: number }) => { x: number; y: number }),
  ) => void;
  undo: () => void;
  redo: () => void;
}

const INITIAL_ROOM_ID = "room-1";

function createRoomConfigFromRoom(room: RoomNode): RoomConfig {
  return {
    width: room.width,
    length: room.length,
    shape: room.shape,
    colorScheme: room.colorScheme,
    wallColor: room.wallColor,
    shading: room.shading,
  };
}

function createRoomFromConfig(id: string, config: RoomConfig): RoomNode {
  return {
    id,
    name: "Room 1",
    x: 0,
    y: 0,
    width: config.width,
    length: config.length,
    shape: config.shape,
    colorScheme: config.colorScheme,
    wallColor: config.wallColor,
    shading: config.shading,
  };
}

function getSelectedRoom(state: {
  rooms: RoomNode[];
  activeRoomId: string | null;
}): RoomNode | undefined {
  return (
    state.rooms.find((room) => room.id === state.activeRoomId) ?? state.rooms[0]
  );
}

function withUpdatedRoomConfig(
  rooms: RoomNode[],
  activeRoomId: string | null,
  fallbackConfig: RoomConfig,
): RoomConfig {
  const room =
    rooms.find((candidate) => candidate.id === activeRoomId) ??
    rooms[0] ??
    null;
  return room ? createRoomConfigFromRoom(room) : fallbackConfig;
}

function removeDoorsForRoom(doors: DoorOpening[], roomId: string) {
  return doors.filter(
    (door) => door.roomAId !== roomId && door.roomBId !== roomId,
  );
}

function clampRoomsAwayFromOverlap(
  rooms: RoomNode[],
  candidate: RoomNode,
  side: RoomAttachSide,
): RoomNode {
  let nextRoom = candidate;

  for (const room of rooms) {
    if (room.id === candidate.id) {
      continue;
    }

    const current = getRoomRect(nextRoom);
    const other = getRoomRect(room);
    const overlaps =
      current.left < other.right &&
      current.right > other.left &&
      current.top < other.bottom &&
      current.bottom > other.top;

    if (overlaps) {
      if (side === "right") {
        nextRoom = { ...nextRoom, x: other.right };
      } else if (side === "left") {
        nextRoom = { ...nextRoom, x: other.left - nextRoom.width };
      } else if (side === "bottom") {
        nextRoom = { ...nextRoom, y: other.bottom };
      } else {
        nextRoom = { ...nextRoom, y: other.top - nextRoom.length };
      }
    }
  }

  return nextRoom;
}

export const useStore = create<EditorState>((set, get) => ({
  roomConfig: {
    width: 500,
    length: 500,
    shape: "rectangular",
    colorScheme: "#e2e8f0",
    wallColor: "#f1f5f9",
    shading: "standard",
  }, // Default room 500x500 cm
  rooms: [
    createRoomFromConfig(INITIAL_ROOM_ID, {
      width: 500,
      length: 500,
      shape: "rectangular",
      colorScheme: "#e2e8f0",
      wallColor: "#f1f5f9",
      shading: "standard",
    }),
  ],
  doorOpenings: [],
  furnitureLayout: [],
  activeItem: null,
  activeRoomId: INITIAL_ROOM_ID,
  history: [],
  historyIndex: -1,
  canvasZoom: 1,
  canvasPan: { x: 0, y: 0 },

  setCanvasZoom: (zoom) =>
    set((state) => ({
      canvasZoom: typeof zoom === "function" ? zoom(state.canvasZoom) : zoom,
    })),

  setCanvasPan: (pan) =>
    set((state) => ({
      canvasPan: typeof pan === "function" ? pan(state.canvasPan) : pan,
    })),

  setRoomConfig: (config) =>
    set((state) => {
      const nextRoomConfig = { ...state.roomConfig, ...config };
      const selectedRoom = getSelectedRoom(state);
      const nextRooms = selectedRoom
        ? state.rooms.map((room) =>
            room.id === selectedRoom.id
              ? {
                  ...room,
                  width: nextRoomConfig.width,
                  length: nextRoomConfig.length,
                  shape: nextRoomConfig.shape,
                  colorScheme: nextRoomConfig.colorScheme,
                  wallColor: nextRoomConfig.wallColor,
                  shading: nextRoomConfig.shading,
                }
              : room,
          )
        : state.rooms;

      const geometryChanged =
        config.width !== undefined ||
        config.length !== undefined ||
        config.shape !== undefined;

      return {
        roomConfig: nextRoomConfig,
        rooms: nextRooms,
        doorOpenings:
          geometryChanged && selectedRoom
            ? removeDoorsForRoom(state.doorOpenings, selectedRoom.id)
            : state.doorOpenings,
      };
    }),

  setRooms: (rooms) =>
    set((state) => ({
      rooms,
      activeRoomId:
        rooms.find((room) => room.id === state.activeRoomId)?.id ??
        rooms[0]?.id ??
        null,
      roomConfig: withUpdatedRoomConfig(
        rooms,
        state.activeRoomId,
        state.roomConfig,
      ),
    })),

  updateRoom: (id, updates) =>
    set((state) => {
      const nextRooms = state.rooms.map((room) => {
        if (room.id !== id) {
          return room;
        }

        const nextRoom = { ...room, ...updates };
        if (nextRoom.shape === "square") {
          const size = updates.width ?? updates.length ?? room.width;
          nextRoom.width = size;
          nextRoom.length = size;
        }
        return nextRoom;
      });

      const geometryChanged =
        updates.width !== undefined ||
        updates.length !== undefined ||
        updates.shape !== undefined ||
        updates.x !== undefined ||
        updates.y !== undefined;

      return {
        rooms: nextRooms,
        roomConfig: withUpdatedRoomConfig(
          nextRooms,
          state.activeRoomId,
          state.roomConfig,
        ),
        doorOpenings: geometryChanged
          ? removeDoorsForRoom(state.doorOpenings, id)
          : state.doorOpenings,
      };
    }),

  addAdjacentRoom: (side) =>
    set((state) => {
      const baseRoom = getSelectedRoom(state);
      if (!baseRoom) {
        return state;
      }

      const nextId = crypto.randomUUID();
      const candidate = createAdjacentRoom(baseRoom, side, nextId);
      const nextRoom = clampRoomsAwayFromOverlap(state.rooms, candidate, side);
      const nextRooms = [...state.rooms, nextRoom];

      return {
        rooms: nextRooms,
        activeRoomId: nextId,
        roomConfig: createRoomConfigFromRoom(nextRoom),
      };
    }),

  removeRoom: (id) =>
    set((state) => {
      if (state.rooms.length <= 1) {
        return state;
      }

      const nextRooms = state.rooms.filter((room) => room.id !== id);
      const nextActiveRoomId =
        state.activeRoomId === id
          ? (nextRooms[0]?.id ?? null)
          : state.activeRoomId;

      return {
        rooms: nextRooms,
        doorOpenings: removeDoorsForRoom(state.doorOpenings, id),
        activeRoomId: nextActiveRoomId,
        roomConfig: withUpdatedRoomConfig(
          nextRooms,
          nextActiveRoomId,
          state.roomConfig,
        ),
      };
    }),

  setActiveRoom: (id) =>
    set((state) => ({
      activeRoomId: id,
      roomConfig: withUpdatedRoomConfig(state.rooms, id, state.roomConfig),
    })),

  addDoorBetweenRooms: (roomAId, roomBId) =>
    set((state) => {
      if (hasDoorBetweenRooms(state.doorOpenings, roomAId, roomBId)) {
        return state;
      }

      const roomA = state.rooms.find((room) => room.id === roomAId);
      const roomB = state.rooms.find((room) => room.id === roomBId);
      if (!roomA || !roomB) {
        return state;
      }

      const nextDoor = buildDoorBetweenRooms(roomA, roomB, crypto.randomUUID());
      if (!nextDoor) {
        return state;
      }

      return {
        doorOpenings: [...state.doorOpenings, nextDoor],
      };
    }),

  removeDoor: (id) =>
    set((state) => ({
      doorOpenings: state.doorOpenings.filter((door) => door.id !== id),
    })),

  addFurniture: (item) =>
    set((state) => {
      const newItem = { ...item, id: crypto.randomUUID() };
      const newLayout = [...state.furnitureLayout, newItem];
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      return {
        furnitureLayout: newLayout,
        activeItem: newItem.id,
        history: [...newHistory, { furnitureLayout: newLayout }],
        historyIndex: newHistory.length,
      };
    }),

  updateFurniture: (id, updates) =>
    set((state) => {
      const newLayout = state.furnitureLayout.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      );

      // Only push to history if significant change?
      // For now, we'll push every update to keep it simple, but in real app debouncing is better.
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      return {
        furnitureLayout: newLayout,
        history: [...newHistory, { furnitureLayout: newLayout }],
        historyIndex: newHistory.length,
      };
    }),

  removeFurniture: (id) =>
    set((state) => {
      const newLayout = state.furnitureLayout.filter((item) => item.id !== id);
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      return {
        furnitureLayout: newLayout,
        activeItem: state.activeItem === id ? null : state.activeItem,
        history: [...newHistory, { furnitureLayout: newLayout }],
        historyIndex: newHistory.length,
      };
    }),

  setActiveItem: (id) => set({ activeItem: id }),

  undo: () =>
    set((state) => {
      if (state.historyIndex > 0) {
        const newIndex = state.historyIndex - 1;
        return {
          furnitureLayout: state.history[newIndex].furnitureLayout,
          historyIndex: newIndex,
          activeItem: null, // Clear selection on undo
        };
      } else if (state.historyIndex === 0) {
        return {
          furnitureLayout: [], // Revert to initial empty state
          historyIndex: -1,
          activeItem: null,
        };
      }
      return state;
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex < state.history.length - 1) {
        const newIndex = state.historyIndex + 1;
        return {
          furnitureLayout: state.history[newIndex].furnitureLayout,
          historyIndex: newIndex,
          activeItem: null,
        };
      }
      return state;
    }),
}));
