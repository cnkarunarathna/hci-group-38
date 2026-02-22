"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Store, Eye, ArrowRight } from "lucide-react";

export default function PublicMarketplace() {
  const router = useRouter();
  const [designs, setDesigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicDesigns();
  }, []);

  const fetchPublicDesigns = async () => {
    try {
      const res = await fetch("/api/designs?published=true");
      if (res.ok) {
        const data = await res.json();
        setDesigns(data);
      }
    } catch (error) {
      console.error("Failed to fetch marketplace designs:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-full text-orange-600 dark:text-orange-400">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Public Design Marketplace</h1>
              <p className="text-xs text-zinc-500">
                Explore and purchase concepts from our top designers.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 mt-8">
        {loading ? (
          <div className="text-center py-20 text-zinc-500">
            Loading marketplace...
          </div>
        ) : designs.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300">
              No public designs yet.
            </h2>
            <p className="text-sm text-zinc-500 mt-2">
              Check back later when designers have published their work.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {designs.map((design) => (
              <Card
                key={design._id}
                className="overflow-hidden flex flex-col group cursor-pointer hover:border-orange-500/50 transition-colors"
                onClick={() => router.push(`/marketplace/${design._id}`)}
              >
                <div className="aspect-video bg-zinc-100 dark:bg-zinc-800 border-b relative">
                  {/* Placeholder for real thumbnail if available, otherwise just an icon */}
                  {design.thumbnail ? (
                    <img
                      src={design.thumbnail}
                      alt={design.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-zinc-300 group-hover:scale-105 transition-transform duration-500">
                      <Eye className="w-10 h-10 opacity-50" />
                    </div>
                  )}
                </div>
                <CardHeader className="pb-3 flex-1">
                  <CardTitle className="text-lg leading-tight truncate">
                    {design.name}
                  </CardTitle>
                  <CardDescription className="text-xs mt-1">
                    Designed by{" "}
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                      {design.userId?.name || "Unknown"}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="pb-4 pt-0 flex justify-between items-center mt-2">
                  <span className="text-sm font-semibold text-orange-600">
                    {design.furnitureLayout?.length || 0} Items
                  </span>
                  <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-orange-500 transition-colors" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
