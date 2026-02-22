"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
} from "lucide-react";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { DesignThumbnail3D } from "@/components/designer/DesignThumbnail3D";
import { motion } from "framer-motion";

const fadeUpVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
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
          prev.map((d) => d._id === id ? { ...d, isPublished: !currentStatus } : d)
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
          <p className="text-sm text-zinc-500 font-medium">Loading your studio...</p>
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
              Create, manage, and publish your room layouts from your personal design studio.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ======================== MAIN CONTENT ======================== */}
      <main className="flex-1 container mx-auto px-4 sm:px-8 py-10">
        {loadingDesigns ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse">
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
              <h3 className="text-zinc-900 dark:text-zinc-50 text-xl font-bold mb-1">No designs yet</h3>
              <p className="text-zinc-500 text-sm">Create your first room layout to get started.</p>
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
              <motion.div
                key={design._id}
                variants={cardVariants}
                whileHover={{ y: -4, transition: { duration: 0.25 } }}
                className="group"
              >
                <Card className="overflow-hidden flex flex-col border-0 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-orange-900/5 transition-all duration-500 relative">
                  {/* Gradient top border on hover */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-orange-500 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

                  {/* 3D Preview */}
                  <div className="aspect-video relative overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <DesignThumbnail3D design={design} />

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-zinc-900/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-10">
                      <Button
                        size="sm"
                        onClick={() => router.push(`/editor?id=${design._id}`)}
                        className="bg-gradient-to-r from-orange-600 to-amber-500 text-white border-0 hover:from-orange-700 hover:to-amber-600 shadow-md"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteDesign(design._id)}
                        className="bg-white/10 border-white/20 text-white hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    {/* Published badge */}
                    {design.isPublished && (
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-green-700 dark:text-green-400 bg-green-100/90 dark:bg-green-900/50 border border-green-200/50 dark:border-green-700/30 z-10 backdrop-blur-sm">
                        <Globe className="w-3 h-3" />Public
                      </div>
                    )}
                  </div>

                  {/* Card body */}
                  <CardContent className="p-5 flex flex-col gap-4 flex-1">
                    <div>
                      <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-base truncate group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300 mb-0.5">
                        {design.name}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {new Date(design.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        {" · "}
                        {design.furnitureLayout?.length || 0} item{(design.furnitureLayout?.length || 0) !== 1 ? "s" : ""}
                      </p>
                    </div>

                    {/* Publish row */}
                    <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800">
                      <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                        {design.isPublished ? (
                          <><Globe className="w-3.5 h-3.5 text-green-500" /><span className="text-green-600 dark:text-green-400 font-medium">Public</span></>
                        ) : (
                          <><Lock className="w-3.5 h-3.5" />Private</>
                        )}
                      </span>
                      <Switch
                        checked={design.isPublished}
                        onCheckedChange={() => togglePublish(design._id, design.isPublished)}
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
