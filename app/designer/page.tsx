"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Palette, LogOut, Plus, Edit2, Globe, Lock, Trash2, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";

export default function DesignerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [designs, setDesigns] = useState<any[]>([]);
  const [loadingDesigns, setLoadingDesigns] = useState(true);

  useEffect(() => {
    if (
      status === "unauthenticated" ||
      (session && session.user.role !== "designer")
    ) {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  useEffect(() => {
    if (status === "authenticated" && session.user.role === "designer") {
      fetchDesigns();
    }
  }, [status, session]);

  const fetchDesigns = async () => {
    setLoadingDesigns(true);
    try {
      const res = await fetch("/api/designs");
      if (res.ok) {
        const data = await res.json();
        setDesigns(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingDesigns(false);
    }
  };

  const togglePublish = async (id: string, currentStatus: boolean) => {
    try {
      await fetch(`/api/designs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !currentStatus }),
      });
      fetchDesigns();
    } catch (error) {
      console.error("Failed to update publish status");
    }
  };

  const deleteDesign = async (id: string) => {
    if (!confirm("Are you sure you want to delete this design?")) return;
    try {
      await fetch(`/api/designs/${id}`, { method: "DELETE" });
      fetchDesigns();
    } catch (error) {
      console.error("Failed to delete");
    }
  };

  if (status === "loading" || !session || session.user.role !== "designer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <p className="text-zinc-500">Loading designer portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Palette className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                Designer Portfolio
              </h1>
              <p className="text-sm text-zinc-500">
                Manage your interior designs and publish concepts.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <Button 
              className="bg-orange-600 hover:bg-orange-700 text-white shadow-md"
              onClick={() => router.push("/editor")}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Layout
            </Button>
            <Button
              variant="outline"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </header>

        <div>
          <h2 className="text-xl font-bold mb-4">Your Saved Designs</h2>
          {loadingDesigns ? (
            <div className="text-zinc-500 text-sm">Loading concepts...</div>
          ) : designs.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 text-center text-zinc-500">
              You haven't created any room designs yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {designs.map((design) => (
                <Card key={design._id} className="overflow-hidden flex flex-col group relative">
                  <div className="aspect-video bg-zinc-100 dark:bg-zinc-800 border-b relative">
                    {/* Placeholder for thumbnail */}
                    <div className="absolute inset-0 flex items-center justify-center text-zinc-300">
                      <Eye className="w-10 h-10 opacity-50" />
                    </div>
                  </div>
                  <CardHeader className="pb-3 flex-1">
                    <CardTitle className="text-lg leading-tight truncate">
                      {design.name}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {new Date(design.updatedAt).toLocaleDateString()} • {design.furnitureLayout?.length || 0} Items
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-3 border-t bg-zinc-50/50 dark:bg-zinc-900/50 pt-4 flex items-center justify-between">
                     <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
                       {design.isPublished ? (
                         <><Globe className="w-3.5 h-3.5 text-green-500"/> Publicly Visible</>
                       ) : (
                         <><Lock className="w-3.5 h-3.5 text-zinc-400"/> Private</>
                       )}
                     </span>
                     <Switch 
                       checked={design.isPublished}
                       onCheckedChange={() => togglePublish(design._id, design.isPublished)}
                     />
                  </CardContent>
                  <CardFooter className="pt-0 p-4 flex gap-2">
                    <Button 
                      variant="default" 
                      className="w-full text-xs shadow-none border bg-zinc-900 text-white" 
                      size="sm"
                      onClick={() => router.push(`/editor?id=${design._id}`)}
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="px-3 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                      onClick={() => deleteDesign(design._id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
