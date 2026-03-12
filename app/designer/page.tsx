"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Palette,
  LogOut,
  Plus,
  Edit2,
  Globe,
  Lock,
  Trash2,
  Sparkles,
  Layers,
  ArrowRight,
  LayoutTemplate,
  Cuboid,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { ReadOnlyVisualizer } from "@/components/visualizer/ReadOnlyVisualizer";
import { motion } from "framer-motion";

const fadeUpVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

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
      if (res.ok) setDesigns(await res.json());
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingDesigns(false);
    }
  };

  const togglePublish = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/designs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !currentStatus }),
      });
      if (res.ok) {
        setDesigns((prev) =>
          prev.map((d) =>
            d._id === id ? { ...d, isPublished: !currentStatus } : d,
          ),
        );
      } else {
        const err = await res.json();
        alert(`Failed to update: ${err.message}`);
      }
    } catch {
      alert("An error occurred while publishing.");
    }
  };

  const deleteDesign = async (id: string) => {
    try {
      const res = await fetch(`/api/designs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDesigns((prev) => prev.filter((d) => d._id !== id));
      } else {
        const err = await res.json();
        alert(`Failed to delete: ${err.message}`);
      }
    } catch {
      alert("An error occurred while deleting the design.");
    }
  };

  if (status === "loading" || !session || session.user.role !== "designer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center animate-pulse">
            <Palette className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm text-zinc-500 font-medium">
            Loading your studio...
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
              <Palette className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Design Studio
            </span>
            <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium text-xs">
              {session.user.name || session.user.email}
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-500">
              <Layers className="w-3.5 h-3.5 text-orange-500" />
              {designs.length} design{designs.length !== 1 ? "s" : ""}
            </div>
            <Button
              onClick={() => router.push("/editor")}
              className="bg-gradient-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 shadow-md shadow-orange-600/20 border-0 hover:-translate-y-0.5 transition-all"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Design
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-zinc-600 dark:text-zinc-400"
            >
              <LogOut className="w-4 h-4 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* ======================== HERO STRIP ======================== */}
      <section className="relative bg-white dark:bg-zinc-950 border-b border-zinc-200/60 dark:border-zinc-800/60 py-12 sm:py-16 overflow-hidden">
        {/* Mesh gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(251,146,60,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(251,146,60,0.06),transparent)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.015)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="container mx-auto px-4 sm:px-8 text-center">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-center gap-4"
          >
            <motion.div variants={fadeUpVariants}>
              <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium px-4 py-1.5 text-xs uppercase tracking-wider">
                <Sparkles className="h-3 w-3 mr-1.5" />
                Your Portfolio
              </Badge>
            </motion.div>
            <motion.h1
              variants={fadeUpVariants}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
            >
              Your Interior{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
                Designs
              </span>
            </motion.h1>
            <motion.p
              variants={fadeUpVariants}
              className="text-zinc-500 dark:text-zinc-400 text-base max-w-md"
            >
              Create, manage, and publish your room layouts from your personal
              design studio.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ======================== MAIN CONTENT ======================== */}
      <main className="flex-1 container mx-auto px-4 sm:px-8 py-10">
        {loadingDesigns ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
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
        ) : designs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-28 gap-5"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-xl shadow-orange-500/20">
              <LayoutTemplate className="w-9 h-9 text-white" />
            </div>
            <div className="text-center">
              <h3 className="text-zinc-900 dark:text-zinc-50 text-xl font-bold mb-1">
                No designs yet
              </h3>
              <p className="text-zinc-500 text-sm">
                Create your first room layout to get started.
              </p>
            </div>
            <Button
              onClick={() => router.push("/editor")}
              className="group bg-gradient-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 shadow-lg shadow-orange-600/20 border-0 hover:-translate-y-0.5 transition-all"
            >
              Start Designing
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {designs.map((design) => (
              <motion.div variants={cardVariants} key={design._id}>
                <Card className="h-[460px] overflow-hidden flex flex-col group cursor-pointer border-zinc-200/60 dark:border-zinc-800/60 hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500 rounded-3xl bg-white dark:bg-zinc-900/50 backdrop-blur-sm">
                  <div className="h-[260px] bg-slate-100 dark:bg-slate-900 border-b border-zinc-100 dark:border-zinc-800 relative overflow-hidden">
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-zinc-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex pt-4 justify-center pointer-events-none">
                      <div className="flex items-center gap-2 bg-white/90 text-zinc-900 px-5 rounded-full font-semibold text-xs transform -translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-xl h-8">
                        <Edit2 className="w-3 h-3" />
                        Edit Design
                      </div>
                    </div>

                    {/* 3D Preview */}
                    {design?.furnitureLayout ? (
                      <div className="w-full h-full pointer-events-none">
                        <ReadOnlyVisualizer
                          roomConfig={design.roomConfig}
                          rooms={design.rooms}
                          doorOpenings={design.doorOpenings}
                          furnitureLayout={design.furnitureLayout}
                          mini={true}
                        />
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-zinc-300">
                        <Cuboid className="w-16 h-16 opacity-30" />
                      </div>
                    )}

                    {/* Published badge */}
                    {design.isPublished && (
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-green-700 dark:text-green-400 bg-green-100/90 dark:bg-green-900/50 border border-green-200/50 dark:border-green-700/30 z-10 backdrop-blur-sm">
                        <Globe className="w-3 h-3" />
                        Public
                      </div>
                    )}

                    {/* Edit / Delete actions */}
                    <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/editor?id=${design._id}`);
                        }}
                        className="bg-gradient-to-r from-orange-600 to-amber-500 text-white border-0 hover:from-orange-700 hover:to-amber-600 shadow-md"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteDesign(design._id);
                        }}
                        className="bg-white/10 border-white/20 text-white hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  <CardHeader className="p-6 pb-2">
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <CardTitle className="text-xl font-bold leading-tight line-clamp-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                        {design.name}
                      </CardTitle>
                    </div>
                    <CardDescription className="text-sm text-zinc-400">
                      {new Date(design.updatedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                      {" · "}
                      {design.furnitureLayout?.length || 0} item
                      {(design.furnitureLayout?.length || 0) !== 1 ? "s" : ""}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="p-6 pt-4 mt-auto">
                    <div className="flex justify-between items-center pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                      <div className="flex flex-col">
                        <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider mb-1">
                          Visibility
                        </span>
                        <span className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                          {design.isPublished ? (
                            <>
                              <Globe className="w-3.5 h-3.5 text-green-500" />
                              <span className="text-green-600 dark:text-green-400">
                                Public
                              </span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5 text-zinc-400" />
                              Private
                            </>
                          )}
                        </span>
                      </div>
                      <Switch
                        checked={design.isPublished}
                        onCheckedChange={() =>
                          togglePublish(design._id, design.isPublished)
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
