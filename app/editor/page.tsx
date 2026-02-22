'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Toolbar } from '@/components/editor/Toolbar';
import { RoomConfiguration } from '@/components/editor/RoomConfiguration';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';
import { EditorCanvas } from '@/components/editor/EditorCanvas';
import { Visualizer } from '@/components/visualizer/Visualizer';
import { ModelBrowser } from '@/components/editor/ModelBrowser';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save, Loader2, LayoutGrid, Box, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { useStore } from '@/store/useStore';

function EditorContent() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const designId = searchParams.get('id');

  const { roomConfig, furnitureLayout, setRoomConfig } = useStore();
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [designName, setDesignName] = useState(`Design ${new Date().toLocaleDateString()}`);
  const [showBrowser, setShowBrowser] = useState(true);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');

  useEffect(() => {
    if (status !== 'authenticated') return;

    if (designId) {
      // Load existing design
      const fetchDesign = async () => {
        setIsLoading(true);
        try {
          const res = await fetch(`/api/designs/${designId}`);
          if (res.ok) {
            const data = await res.json();
            setDesignName(data.name);
            setRoomConfig(data.roomConfig);
            useStore.setState({ 
              furnitureLayout: data.furnitureLayout,
              history: [{ furnitureLayout: data.furnitureLayout }],
              historyIndex: 0,
              activeItem: null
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
      setRoomConfig({ width: 500, length: 500, colorScheme: '#f1f5f9', wallColor: '#cbd5e1', shading: 'standard' });
      useStore.setState({
        furnitureLayout: [],
        history: [],
        historyIndex: -1,
        activeItem: null
      });
    }
  }, [designId, status, setRoomConfig]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      const method = designId ? 'PUT' : 'POST';
      const endpoint = designId ? `/api/designs/${designId}` : '/api/designs';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: designName,
          roomConfig,
          furniture: furnitureLayout,
        })
      });

      if (!res.ok) throw new Error('Failed to save');
      
      if (!designId) {
        const savedData = await res.json();
        router.replace(`/editor?id=${savedData._id}`);
      }
      
      alert('Design saved successfully!');
    } catch (error) {
      console.error(error);
      alert('Error saving design');
    } finally {
      setIsSaving(false);
    }
  };

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  if (isLoading || status === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <input 
            type="text"
            className="text-xl font-bold bg-transparent border-none outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 text-slate-800"
            value={designName}
            onChange={(e) => setDesignName(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          {/* 2D / 3D toggle */}
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 gap-0.5">
            <Button
              variant={viewMode === '2d' ? 'secondary' : 'ghost'}
              size="sm"
              className="gap-1.5 h-8 px-3 text-xs"
              onClick={() => setViewMode('2d')}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              2D
            </Button>
            <Button
              variant={viewMode === '3d' ? 'secondary' : 'ghost'}
              size="sm"
              className="gap-1.5 h-8 px-3 text-xs"
              onClick={() => setViewMode('3d')}
            >
              <Box className="h-3.5 w-3.5" />
              3D
            </Button>
          </div>

          <Button
            variant={showBrowser ? 'secondary' : 'outline'}
            size="sm"
            className="gap-2"
            onClick={() => setShowBrowser((v) => !v)}
            title="Toggle Model Browser"
          >
            <LayoutGrid className="h-4 w-4" />
            Models
          </Button>
          <Button 
            variant="default" 
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSaving ? 'Saving...' : 'Save Design'}
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Sidebar - Configuration */}
        <aside className="w-80 flex-shrink-0 bg-slate-50 border-r border-slate-200 overflow-y-auto p-4 space-y-6">
          <RoomConfiguration />
          <PropertiesPanel />
        </aside>

        {/* Center Area - Canvas & Toolbar */}
        <main className="flex-1 flex flex-col relative w-full h-full bg-slate-100 overflow-hidden">
          <Toolbar />
          
          <div className="flex-1 p-4 overflow-hidden relative w-full h-full">
            {viewMode === '2d' ? (
              /* 2D Editor Canvas */
              <div className="w-full h-full bg-white shadow-lg border border-slate-200 rounded-lg overflow-hidden flex flex-col relative">
                <div className="absolute top-2 left-2 bg-slate-800/80 text-white px-2 py-1 rounded text-xs font-medium z-10 backdrop-blur-sm">
                  2D Floor Plan
                </div>
                <div className="flex-1 overflow-auto flex items-center justify-center p-8 bg-slate-100 relative">
                  <EditorCanvas />
                </div>
              </div>
            ) : (
              /* 3D Visualizer */
              <div className="w-full h-full rounded-lg shadow-lg border border-slate-700 overflow-hidden relative">
                <Visualizer />
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar - Model Browser */}
        {showBrowser && (
          <aside className="w-72 flex-shrink-0 border-l border-slate-200 bg-slate-50 overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-slate-700">Model Browser</span>
              <span className="ml-auto text-xs text-slate-400">61 models</span>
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
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    }>
      <EditorContent />
    </Suspense>
  );
}
