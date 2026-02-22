"use client";

import { Undo, Redo, Share2, Save, MonitorPlay } from "lucide-react";
import { Button } from "@/components/ui/button";

// The components we just built
import { RoomConfiguration } from "@/components/editor/RoomConfiguration";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { FurnitureLibrary } from "@/components/editor/FurnitureLibrary";
import { PropertiesPanel } from "@/components/editor/PropertiesPanel";
import { Visualizer3D } from "@/components/visualizer/Visualizer3D";

import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { useEditorStore } from "@/store/editorStore";

function EditorContent() {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [isSaving, setIsSaving] = useState(false);
  const { data: session } = useSession();
  const { roomConfig, furniture, setRoomConfig } = useEditorStore();
  const searchParams = useSearchParams();
  const designId = searchParams.get('id');

  useEffect(() => {
    // Load existing design if id is present
    if (designId) {
      fetch(`/api/designs/${designId}`)
        .then(res => res.json())
        .then(data => {
          if (data.roomConfig) setRoomConfig(data.roomConfig);
          // Assuming a similar setFurniture action exists, else handle carefully
          // We omitted setFurniture in the store so far, you may need to add it or just stick to new designs
        })
        .catch(console.error);
    }
  }, [designId, setRoomConfig]);

  const handleSave = async () => {
    if (!session) return alert("Please log in to save designs");
    
    setIsSaving(true);
    try {
      const payload = {
        name: "My Room Design",
        description: "Created in VizuRoom Visualizer",
        roomConfig,
        furniture,
      };

      const url = designId ? `/api/designs/${designId}` : "/api/designs";
      const method = designId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to save");
      alert("Design saved successfully!");
    } catch (error) {
      console.error(error);
      alert("Error saving design");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Editor Toolbar */}
      <header className="h-14 border-b flex items-center justify-between px-4 bg-zinc-50">
        <div className="flex items-center gap-4">
          <div className="font-semibold text-sm">VizuRoom <span className="text-zinc-400 font-normal ml-2">Untitled Design</span></div>
          <div className="h-4 w-px bg-zinc-300"></div>
          
          {/* View Toggles */}
          <div className="flex bg-zinc-200/50 p-1 rounded-lg">
            <button 
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${viewMode === '2d' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`}
              onClick={() => setViewMode('2d')}
            >
              2D Mapping
            </button>
            <button 
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${viewMode === '3d' ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/20' : 'text-zinc-500 hover:text-zinc-900'}`}
              onClick={() => setViewMode('3d')}
            >
              <MonitorPlay className="w-3.5 h-3.5" />
              3D Preview
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Undo/Redo - Implementation later */}
          <div className="flex gap-1 mr-4">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-800" disabled>
              <Undo className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-800" disabled>
              <Redo className="h-4 w-4" />
            </Button>
          </div>
          
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
          <Button 
            size="sm" 
            className="h-8 text-xs gap-1.5 bg-orange-500 hover:bg-orange-600"
            onClick={handleSave}
            disabled={isSaving}
          >
            <Save className="h-3.5 w-3.5" />
            {isSaving ? "Saving..." : "Save Design"}
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar (Configuration & Library) */}
        <aside className="w-72 flex flex-col border-r bg-white overflow-y-auto">
          <RoomConfiguration />
          <FurnitureLibrary />
        </aside>

        {/* Center Canvas Area */}
        <div className="flex-1 relative bg-zinc-50">
          {viewMode === '2d' ? (
             <EditorCanvas /> 
          ) : (
             <Visualizer3D />
          )}
        </div>

        {/* Right Sidebar (Properties) */}
        <aside className="w-64 border-l bg-white">
          <PropertiesPanel />
        </aside>

      </main>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading editor...</div>}>
      <EditorContent />
    </Suspense>
  );
}
