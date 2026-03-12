import { create } from "zustand";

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
  furnitureLayout: FurnitureItem[];
  activeItem: string | null;
  history: { furnitureLayout: FurnitureItem[] }[];
  historyIndex: number;

  // Canvas Viewport State
  canvasZoom: number;
  canvasPan: { x: number; y: number };

  // Actions
  setRoomConfig: (config: Partial<RoomConfig>) => void;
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

export const useStore = create<EditorState>((set, get) => ({
  roomConfig: {
    width: 500,
    length: 500,
    shape: "rectangular",
    colorScheme: "#e2e8f0",
    wallColor: "#f1f5f9",
    shading: "standard",
  }, // Default room 500x500 cm
  furnitureLayout: [],
  activeItem: null,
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
    set((state) => ({
      roomConfig: { ...state.roomConfig, ...config },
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
