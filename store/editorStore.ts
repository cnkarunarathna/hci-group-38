import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type RoomShape = 'rectangular' | 'l-shaped' | 't-shaped';

export interface RoomConfig {
  width: number;
  length: number;
  height: number;
  shape: RoomShape;
  floorColor: string;
  wallColor: string;
}

export interface FurnitureItem {
  id: string;
  type: string;
  modelUrl?: string;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  color: string;
  dimensions: { width: number; height: number; depth: number }; // Base dimensions
}

interface EditorState {
  roomConfig: RoomConfig;
  furniture: FurnitureItem[];
  selectedFurnitureId: string | null;
  
  // Actions
  setRoomConfig: (config: Partial<RoomConfig>) => void;
  addFurniture: (item: Omit<FurnitureItem, 'id'>) => void;
  updateFurniture: (id: string, updates: Partial<FurnitureItem>) => void;
  removeFurniture: (id: string) => void;
  selectFurniture: (id: string | null) => void;
  
  // Undo/Redo support could be added here later using middleware or custom logic
}

const initialRoomConfig: RoomConfig = {
  width: 5, // meters
  length: 4, // meters
  height: 2.8, // meters
  shape: 'rectangular',
  floorColor: '#e5e7eb', // zinc-200
  wallColor: '#ffffff',
};

export const useEditorStore = create<EditorState>((set) => ({
  roomConfig: initialRoomConfig,
  furniture: [],
  selectedFurnitureId: null,

  setRoomConfig: (config) =>
    set((state) => ({
      roomConfig: { ...state.roomConfig, ...config },
    })),

  addFurniture: (item) =>
    set((state) => ({
      furniture: [...state.furniture, { ...item, id: uuidv4() }],
    })),

  updateFurniture: (id, updates) =>
    set((state) => ({
      furniture: state.furniture.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),

  removeFurniture: (id) =>
    set((state) => ({
      furniture: state.furniture.filter((item) => item.id !== id),
      selectedFurnitureId: state.selectedFurnitureId === id ? null : state.selectedFurnitureId,
    })),

  selectFurniture: (id) =>
    set({ selectedFurnitureId: id }),
}));
