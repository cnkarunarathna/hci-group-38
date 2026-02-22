"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, Clock, Map } from "lucide-react";
import Link from "next/link";
import { useEditorStore } from "@/store/editorStore";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [designs, setDesigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { setRoomConfig } = useEditorStore();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchDesigns();
    }
  }, [status, router]);

  const fetchDesigns = async () => {
    try {
      const res = await fetch("/api/designs");
      if (res.ok) {
        const data = await res.json();
        setDesigns(data);
      }
    } catch (error) {
      console.error("Failed to fetch designs", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteDesign = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirm("Are you sure you want to delete this design?")) return;
    
    try {
      const res = await fetch(`/api/designs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDesigns(designs.filter(d => d._id !== id));
      }
    } catch (error) {
      console.error("Failed to delete design", error);
    }
  };

  const startNewDesign = () => {
    // Reset store optionally here
    router.push("/editor");
  };

  if (status === "loading" || loading) {
    return <div className="min-h-screen flex items-center justify-center bg-zinc-50">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-zinc-50 pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">My Designs</h1>
            <p className="mt-1 text-zinc-500">Welcome back, {session?.user?.name}</p>
          </div>
          <Button 
            onClick={startNewDesign}
            className="bg-orange-600 hover:bg-orange-700 text-white gap-2 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {designs.length === 0 ? (
            <div className="col-span-full py-16 text-center border-2 border-dashed border-zinc-200 rounded-xl bg-white">
              <Map className="mx-auto h-12 w-12 text-zinc-300 mb-3" />
              <h3 className="text-lg font-medium text-zinc-900">No designs yet</h3>
              <p className="mt-1 text-sm text-zinc-500 mb-6">Create your first room design to get started.</p>
              <Button onClick={startNewDesign} variant="outline" className="border-orange-200 text-orange-600 hover:bg-orange-50">
                Start Designer
              </Button>
            </div>
          ) : (
            designs.map((design) => (
              <Card key={design._id} className="group overflow-hidden flex flex-col hover:shadow-lg hover:border-orange-200 transition-all duration-300">
                <div className="aspect-video bg-zinc-100 flex items-center justify-center relative overflow-hidden border-b">
                  {design.thumbnail ? (
                    <img src={design.thumbnail} alt={design.name} className="object-cover w-full h-full" />
                  ) : (
                    <Map className="h-10 w-10 text-zinc-300" />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Link href={`/editor?id=${design._id}`}>
                      <Button variant="secondary" className="gap-2 shrink-0">
                        <Edit2 className="h-4 w-4" /> Open Editor
                      </Button>
                    </Link>
                  </div>
                </div>
                
                <CardHeader className="py-4">
                  <CardTitle className="text-base line-clamp-1">{design.name}</CardTitle>
                  <CardDescription className="line-clamp-2 text-xs">
                    {design.description || "No description provided."}
                  </CardDescription>
                </CardHeader>
                
                <CardFooter className="py-3 px-6 bg-zinc-50/50 border-t flex items-center justify-between text-xs text-zinc-500 mt-auto">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(design.updatedAt).toLocaleDateString()}
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 -mr-2"
                    onClick={(e) => deleteDesign(design._id, e)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
