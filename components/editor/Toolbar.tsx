'use client';

import React from 'react';
import { useStore, FurnitureItem } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Undo, Redo, PlusSquare, Maximize } from 'lucide-react';

const FURNITURE_TYPES = [
  { type: 'Chair', width: 50, depth: 50, height: 90, color: '#3b82f6' },
  { type: 'Table', width: 120, depth: 80, height: 75, color: '#f59e0b' },
  { type: 'Sofa', width: 200, depth: 90, height: 85, color: '#10b981' },
  { type: 'Bed', width: 160, depth: 200, height: 50, color: '#8b5cf6' },
];

export const Toolbar = () => {
  const { addFurniture, undo, redo, historyIndex, history } = useStore();

  const handleAdd = (config: typeof FURNITURE_TYPES[0]) => {
    addFurniture({
      type: config.type,
      x: 100, // starting position
      y: 100,
      rotation: 0,
      scale: 1,
      color: config.color,
      width: config.width,
      depth: config.depth,
      height: config.height,
      shading: 'standard'
    });
  };

  const canUndo = historyIndex > 0 || (historyIndex === 0 && history.length > 0);
  const canRedo = historyIndex < history.length - 1;

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 border-b border-slate-200 bg-white shadow-sm w-full">
      <div className="flex items-center gap-2 pr-4 border-r border-slate-200">
        <Button 
          variant="outline" 
          size="icon" 
          onClick={undo} 
          disabled={!canUndo}
          title="Undo"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button 
          variant="outline" 
          size="icon" 
          onClick={redo} 
          disabled={!canRedo}
          title="Redo"
        >
          <Redo className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-slate-500 mr-2">Add Items:</span>
        {FURNITURE_TYPES.map((item) => (
          <Button 
            key={item.type} 
            variant="secondary" 
            size="sm"
            onClick={() => handleAdd(item)}
            className="flex items-center gap-2"
          >
            <PlusSquare className="h-4 w-4" />
            {item.type}
          </Button>
        ))}
      </div>
    </div>
  );
};
