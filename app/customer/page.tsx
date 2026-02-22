"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  User as UserIcon,
  LogOut,
  X,
  Sparkles,
  Layers,
  Search,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { ReadOnlyVisualizer } from "@/components/visualizer/ReadOnlyVisualizer";
import { motion, AnimatePresence } from "framer-motion";
import { RoomConfig, FurnitureItem } from "@/store/useStore";

interface Design {
  _id: string;
  name: string;
  updatedAt: string;
  roomConfig: RoomConfig;
  furnitureLayout: FurnitureItem[];
  isPublished: boolean;
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.07, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  }),
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

export default function CustomerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [previewDesign, setPreviewDesign] = useState<Design | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (
      status === "unauthenticated" ||
      (session && session.user.role !== "customer")
    ) {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  useEffect(() => {
    if (status === "authenticated" && session.user.role === "customer") {
      fetchPublishedDesigns();
    }
  }, [status, session]);

  const fetchPublishedDesigns = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/designs?published=true");
      if (res.ok) setDesigns(await res.json());
    } catch (err) {
      console.error("Failed to fetch designs:", err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = designs.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  if (status === "loading" || !session || session.user.role !== "customer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center animate-pulse">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm text-zinc-500 font-medium">
            Loading customer portal...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950 overflow-x-hidden">
      {/* ======================== NAVBAR ======================== */}
      <header className="sticky top-0 z-50 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Design Gallery
            </span>
            <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium text-xs hidden sm:inline-flex">
              <UserIcon className="w-3 h-3 mr-1" />
              {session.user.name || session.user.email}
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-500">
              <Layers className="w-3.5 h-3.5 text-orange-500" />
              {designs.length} design{designs.length !== 1 ? "s" : ""} available
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-zinc-600 dark:text-zinc-400"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* ======================== HERO STRIP ======================== */}
      <section className="relative bg-white dark:bg-zinc-950 border-b border-zinc-200/60 dark:border-zinc-800/60 py-10 sm:py-14 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(251,146,60,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(251,146,60,0.06),transparent)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.015)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="container mx-auto px-4 sm:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center gap-4"
          >
            <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium px-4 py-1.5 text-xs uppercase tracking-wider">
              <Sparkles className="h-3 w-3 mr-1.5" />
              Published Designs
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              Explore{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
                Room Designs
              </span>
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-base max-w-md">
              Browse beautiful furniture layouts created by our designers. Click
              any design to view an interactive 3D preview.
            </p>

            {/* Search bar */}
            <div className="relative mt-2 w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search designs…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search published designs"
                className="w-full pl-9 pr-4 h-10 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-orange-500/40 shadow-sm"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ======================== GALLERY GRID ======================== */}
      <main id="main-content" className="flex-1 container mx-auto px-4 sm:px-8 py-10">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse"
              >
                <div className="aspect-video bg-zinc-100 dark:bg-zinc-800" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-700" />
                  <div className="h-3 w-1/3 rounded bg-zinc-100 dark:bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-28 gap-5"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-xl shadow-orange-500/20">
              <Sparkles className="w-9 h-9 text-white" />
            </div>
            <div className="text-center">
              <h3 className="text-zinc-900 dark:text-zinc-50 text-xl font-bold mb-1">
                {search ? "No designs match your search" : "No designs published yet"}
              </h3>
              <p className="text-zinc-500 text-sm">
                {search
                  ? "Try a different search term."
                  : "Check back soon — designers are creating beautiful layouts."}
              </p>
            </div>
            {search && (
              <Button
                variant="outline"
                onClick={() => setSearch("")}
                className="text-sm"
              >
                Clear search
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filtered.map((design, i) => (
              <motion.div
                key={design._id}
                custom={i}
                variants={cardVariants}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="group cursor-pointer"
                onClick={() => setPreviewDesign(design)}
                role="button"
                tabIndex={0}
                aria-label={`Preview design: ${design.name}`}
                onKeyDown={(e) => e.key === "Enter" && setPreviewDesign(design)}
              >
                <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-orange-900/5 transition-all duration-500">
                  {/* Gradient top border on hover */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-orange-500 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

                  {/* 3D Preview thumbnail */}
                  <div className="aspect-video relative overflow-hidden bg-zinc-900">
                    {design.roomConfig && (
                      <ReadOnlyVisualizer
                        roomConfig={design.roomConfig}
                        furnitureLayout={design.furnitureLayout || []}
                        mini
                      />
                    )}

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-zinc-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10">
                      <span className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white text-sm font-semibold shadow-lg">
                        View 3D Preview
                      </span>
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="p-5">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-base truncate group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300 mb-1">
                      {design.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-zinc-400">
                        {new Date(design.updatedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                        {" · "}
                        {design.furnitureLayout?.length || 0} item
                        {(design.furnitureLayout?.length || 0) !== 1 ? "s" : ""}
                      </p>
                      <Badge className="bg-green-100/70 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200/50 text-[10px] font-semibold px-2">
                        Published
                      </Badge>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      {/* ======================== 3D PREVIEW MODAL ======================== */}
      <AnimatePresence>
        {previewDesign && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setPreviewDesign(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl bg-zinc-950 border border-zinc-800"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800">
                <div>
                  <h2 className="text-white font-bold text-lg">
                    {previewDesign.name}
                  </h2>
                  <p className="text-zinc-400 text-xs">
                    {previewDesign.furnitureLayout?.length || 0} furniture item
                    {(previewDesign.furnitureLayout?.length || 0) !== 1 ? "s" : ""}{" "}
                    · {previewDesign.roomConfig?.width}×{previewDesign.roomConfig?.length} cm
                  </p>
                </div>
                <button
                  onClick={() => setPreviewDesign(null)}
                  aria-label="Close 3D preview"
                  className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 3D Canvas */}
              <div className="aspect-video w-full">
                {previewDesign.roomConfig && (
                  <ReadOnlyVisualizer
                    roomConfig={previewDesign.roomConfig}
                    furnitureLayout={previewDesign.furnitureLayout || []}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
