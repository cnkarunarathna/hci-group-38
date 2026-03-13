"use client";

import React, { useState, useEffect, Suspense } from "react";
import { Toolbar } from "@/components/editor/Toolbar";
import { RoomConfiguration } from "@/components/editor/RoomConfiguration";
import { PropertiesPanel } from "@/components/editor/PropertiesPanel";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { Visualizer } from "@/components/visualizer/Visualizer";
import { ModelBrowser } from "@/components/editor/ModelBrowser";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Save,
  Loader2,
  LayoutGrid,
  Box,
  LayoutDashboard,
  Globe,
} from "lucide-react";
import Link from "next/link";
import { useStore } from "@/store/useStore";
import { toast } from "sonner";

type FurnitureCatalogItem = {
  textured?: boolean;
};

function EditorContent() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const designId = searchParams.get("id");
  const isJustSaved = React.useRef(false);

  const { roomConfig, rooms, doorOpenings, furnitureLayout, setRoomConfig } =
    useStore();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [designName, setDesignName] = useState(
    `Design ${new Date().toLocaleDateString()}`,
  );
  const [showBrowser, setShowBrowser] = useState(true);
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [modelCounts, setModelCounts] = useState<{
    total: number;
    lowPoly: number;
    polyhaven: number;
  } | null>(null);

  useEffect(() => {
    const fetchModelCounts = async () => {
      try {
        const res = await fetch("/api/furniture?available=true");
        if (!res.ok) return;
        const data = (await res.json()) as FurnitureCatalogItem[];
        const polyhaven = data.filter((item) => item.textured).length;
        const total = data.length;
        setModelCounts({
          total,
          polyhaven,
          lowPoly: total - polyhaven,
        });
      } catch (error) {
        console.error("Failed to load model counts:", error);
      }
    };

    void fetchModelCounts();
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;

    if (designId) {
      if (isJustSaved.current) {
        isJustSaved.current = false;
        return;
      }

      // Load existing design
      const fetchDesign = async () => {
        setIsLoading(true);
        try {
          const res = await fetch(`/api/designs/${designId}`);
          if (res.ok) {
            const data = await res.json();
            setDesignName(data.name);
            setIsPublished(data.isPublished || false);
            setRoomConfig(data.roomConfig);
            useStore.setState({
              rooms: data.rooms?.length
                ? data.rooms
                : [
                    {
                      id: "room-1",
                      name: "Room 1",
                      x: 0,
                      y: 0,
                      width: data.roomConfig.width,
                      length: data.roomConfig.length,
                      shape: data.roomConfig.shape,
                      colorScheme: data.roomConfig.colorScheme,
                      wallColor: data.roomConfig.wallColor,
                      shading: data.roomConfig.shading,
                    },
                  ],
              doorOpenings: data.doorOpenings || [],
              furnitureLayout: data.furnitureLayout,
              history: [{ furnitureLayout: data.furnitureLayout }],
              historyIndex: 0,
              activeItem: null,
              activeRoomId: data.rooms?.[0]?.id || "room-1",
            });
          }
        } catch (error) {
          console.error("Failed to load design:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchDesign();
    } else {
      // New design — reset store to blank defaults so previous work doesn't bleed in
      setDesignName(`Design ${new Date().toLocaleDateString()}`);
      setIsPublished(false);
      setRoomConfig({
        width: 500,
        length: 500,
        shape: "rectangular",
        colorScheme: "#f1f5f9",
        wallColor: "#cbd5e1",
        shading: "standard",
      });
      useStore.setState({
        rooms: [
          {
            id: "room-1",
            name: "Room 1",
            x: 0,
            y: 0,
            width: 500,
            length: 500,
            shape: "rectangular",
            colorScheme: "#f1f5f9",
            wallColor: "#cbd5e1",
            shading: "standard",
          },
        ],
        doorOpenings: [],
        furnitureLayout: [],
        history: [],
        historyIndex: -1,
        activeItem: null,
        activeRoomId: "room-1",
      });
    }
  }, [designId, status, setRoomConfig]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const method = designId ? "PUT" : "POST";
      const endpoint = designId ? `/api/designs/${designId}` : "/api/designs";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: designName,
          roomConfig,
          rooms,
          doors: doorOpenings,
          furniture: furnitureLayout,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      if (!designId) {
        const savedData = await res.json();
        isJustSaved.current = true;
        router.replace(`/editor?id=${savedData._id}`);
      }

      toast.success("Design saved successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save design. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishToggle = async () => {
    if (!designId) {
      toast.info("Please save the design first before publishing.");
      return;
    }
    setIsPublishing(true);
    try {
      const res = await fetch(`/api/designs/${designId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !isPublished }),
      });
      if (!res.ok) throw new Error("Failed to update publish status");
      setIsPublished(!isPublished);
      toast.success(
        isPublished ? "Design unpublished." : "Design published to gallery!",
      );
    } catch (error) {
      console.error(error);
      toast.error("Failed to update publish status.");
    } finally {
      setIsPublishing(false);
    }
  };

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  if (isLoading || status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-sm z-10 sticky top-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-slate-100/50 rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-slate-700" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <input
              type="text"
              className="text-lg font-bold bg-transparent border-none outline-none focus:ring-2 focus:ring-blue-500/50 rounded-md px-2 py-1 text-slate-800 transition-all w-64 hover:bg-slate-50"
              value={designName}
              onChange={(e) => setDesignName(e.target.value)}
              placeholder="Untitled Design"
            />
            {isPublished && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-800 border border-green-200 uppercase tracking-wider">
                Published
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* 2D / 3D toggle - Premium Segmented Control */}
          <div className="flex items-center bg-slate-100/80 p-1 rounded-xl shadow-inner border border-slate-200/50">
            <button
              className={`flex items-center gap-1.5 h-8 px-4 text-xs font-medium rounded-lg transition-all duration-200 ${viewMode === "2d" ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-900/5" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
              onClick={() => setViewMode("2d")}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              2D Editor
            </button>
            <button
              className={`flex items-center gap-1.5 h-8 px-4 text-xs font-medium rounded-lg transition-all duration-200 ${viewMode === "3d" ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-900/5" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"}`}
              onClick={() => setViewMode("3d")}
            >
              <Box className="h-3.5 w-3.5" />
              3D View
            </button>
          </div>

          <div className="h-6 w-px bg-slate-200 mx-1"></div>

          <Button
            variant={showBrowser ? "secondary" : "ghost"}
            size="sm"
            className={`gap-2 rounded-xl transition-all ${showBrowser ? "bg-blue-50 text-blue-700 hover:bg-blue-100" : "text-slate-600"}`}
            onClick={() => setShowBrowser((v) => !v)}
            title="Toggle Model Browser"
          >
            <LayoutGrid className="h-4 w-4" />
            Models
          </Button>

          {designId && (
            <Button
              variant={isPublished ? "outline" : "secondary"}
              size="sm"
              className={`gap-2 rounded-xl transition-colors ${isPublished ? "border-green-200 hover:bg-green-50 text-green-700" : "bg-amber-50 hover:bg-amber-100 text-amber-700"}`}
              onClick={handlePublishToggle}
              disabled={isPublishing}
            >
              {isPublishing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Globe className="h-4 w-4" />
              )}
              {isPublishing
                ? "Updating..."
                : isPublished
                  ? "Unpublish"
                  : "Publish"}
            </Button>
          )}

          <Button
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2 rounded-xl shadow-sm hover:shadow transition-all"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isSaving ? "Saving..." : "Save Design"}
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Configuration */}
        <aside className="w-80 shrink-0 bg-slate-50 border-r border-slate-200 overflow-y-auto p-4 space-y-6">
          <RoomConfiguration />
          <PropertiesPanel />
        </aside>

        {/* Center Area - Canvas & Toolbar */}
        <main className="flex-1 flex flex-col relative w-full h-full bg-slate-100 overflow-hidden">
          <Toolbar />

          <div className="flex-1 p-4 overflow-hidden relative w-full h-full">
            {viewMode === "2d" ? (
              /* 2D Editor Canvas */
              <div className="w-full h-full bg-white shadow-lg border border-slate-200/60 rounded-xl overflow-hidden flex flex-col relative ring-1 ring-slate-900/5">
                <div className="absolute top-4 left-4 bg-white/90 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm z-10 backdrop-blur-md border border-slate-200/50 uppercase tracking-wider">
                  2D Floor Plan
                </div>
                <div className="flex-1 overflow-auto flex items-center justify-center p-8 bg-slate-50/50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-size-[24px_24px] relative">
                  <EditorCanvas />
                </div>
              </div>
            ) : (
              /* 3D Visualizer */
              <div className="w-full h-full rounded-xl shadow-lg border border-slate-200/60 overflow-hidden relative ring-1 ring-slate-900/5">
                <div className="absolute top-4 left-4 bg-white/90 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm z-10 backdrop-blur-md border border-slate-200/50 uppercase tracking-wider">
                  3D Preview
                </div>
                <Visualizer />
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar - Model Browser */}
        {showBrowser && (
          <aside className="w-72 shrink-0 border-l border-slate-200 bg-slate-50 overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-slate-700">
                Model Browser
              </span>
              <span className="ml-auto text-[11px] text-slate-400 text-right leading-tight">
                {modelCounts
                  ? `${modelCounts.total} total (${modelCounts.lowPoly} low-poly + ${modelCounts.polyhaven} polyhaven)`
                  : "Loading..."}
              </span>
            </div>
            <div className="flex-1 overflow-hidden">
              <ModelBrowser />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-50">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <EditorContent />
    </Suspense>
  );
}
