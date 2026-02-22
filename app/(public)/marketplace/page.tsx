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
import { Store, Eye, ArrowRight, Sparkles, Cuboid } from "lucide-react";
import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 },
  },
};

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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans selection:bg-orange-500/30">
      {/* Premium Hero Section */}
      <section className="relative overflow-hidden bg-white dark:bg-zinc-950 border-b border-zinc-200/50 dark:border-zinc-800/50">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-orange-100/40 via-zinc-50/0 to-zinc-50/0 dark:from-orange-900/20 dark:via-zinc-950/0 dark:to-zinc-950/0 pointer-events-none" />
        <div className="absolute right-0 top-0 -mt-20 -mr-20 w-96 h-96 bg-orange-400/10 blur-[100px] rounded-full" />
        <div className="absolute left-10 bottom-0 w-72 h-72 bg-blue-400/10 blur-[80px] rounded-full" />

        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex-1 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-100/80 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800/50 text-orange-700 dark:text-orange-400 text-sm font-semibold tracking-wide shadow-sm">
              <Sparkles className="w-4 h-4" />
              <span>Curated Collections</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-[1.1]">
              Discover Premium <br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-600 to-amber-500">
                Room Layouts
              </span>
            </h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
              Explore meticulously crafted 3D room configurations from our top
              interior designers. Purchase advance blueprints and bring these
              stunning concepts into your own space.
            </p>
            <div className="flex items-center gap-4 pt-4">
              <Button
                size="lg"
                className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl shadow-xl shadow-zinc-900/20 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
              >
                Start Browsing
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="flex-1 w-full relative"
          >
            <div className="relative aspect-square md:aspect-4/3 rounded-3xl overflow-hidden shadow-2xl shadow-orange-500/10 border border-zinc-200/50 dark:border-zinc-800/50 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center">
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
              <Cuboid className="w-32 h-32 text-orange-500/20" />
              <div className="absolute bottom-6 left-6 right-6 p-6 rounded-2xl bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xl border border-white/20 dark:border-zinc-800/50 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-linear-to-tr from-orange-500 to-amber-400 flex items-center justify-center text-white font-bold shadow-inner">
                    VL
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-zinc-100">
                      Featured Designer
                    </p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      Minimalist & Modern Scandi
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Trending Designs
          </h2>
          <span className="text-sm font-medium text-zinc-500 bg-zinc-100 dark:bg-zinc-900 px-3 py-1 rounded-full border border-zinc-200 dark:border-zinc-800">
            {designs.length} Available
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse flex flex-col h-[400px] bg-zinc-200 dark:bg-zinc-800 rounded-3xl"
              />
            ))}
          </div>
        ) : designs.length === 0 ? (
          <div className="text-center py-32 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800 shadow-sm">
            <Store className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-zinc-700 dark:text-zinc-300">
              No public designs yet
            </h2>
            <p className="text-zinc-500 mt-2 max-w-md mx-auto">
              Our designers are hard at work creating beautiful spaces. Please
              check back later for new inventory.
            </p>
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {designs.map((design) => (
              <motion.div variants={item} key={design._id}>
                <Card
                  onClick={() => router.push(`/marketplace/${design._id}`)}
                  className="h-full overflow-hidden flex flex-col group cursor-pointer border-zinc-200/60 dark:border-zinc-800/60 hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500 rounded-3xl bg-white dark:bg-zinc-900/50 backdrop-blur-sm"
                >
                  <div className="aspect-4/3 bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-800 relative overflow-hidden">
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-zinc-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-center justify-center backdrop-blur-[2px]">
                      <div className="flex items-center gap-2 bg-white/90 text-zinc-900 px-5 py-2.5 rounded-full font-semibold text-sm transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-xl">
                        <Eye className="w-4 h-4" />
                        Preview Design
                      </div>
                    </div>
                    {design.thumbnail ? (
                      <img
                        src={design.thumbnail}
                        alt={design.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-zinc-300 group-hover:scale-105 transition-transform duration-700 ease-out">
                        <Cuboid className="w-16 h-16 opacity-30 group-hover:opacity-50 transition-opacity duration-500" />
                      </div>
                    )}
                  </div>
                  <CardHeader className="p-6 pb-2">
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <CardTitle className="text-xl font-bold leading-tight line-clamp-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                        {design.name}
                      </CardTitle>
                    </div>
                    <CardDescription className="text-sm flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-600 dark:text-zinc-400">
                        {design.userId?.name?.charAt(0) || "U"}
                      </div>
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {design.userId?.name || "Unknown Designer"}
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 pt-4 mt-auto">
                    <div className="flex justify-between items-center pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                      <div className="flex flex-col">
                        <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider mb-1">
                          Configuration
                        </span>
                        <span className="text-sm font-bold text-zinc-900 dark:text-white">
                          {design.furnitureLayout?.length || 0} Furnishings
                        </span>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center text-orange-600 dark:text-orange-400 group-hover:bg-orange-600 group-hover:text-white transition-colors duration-300">
                        <ArrowRight className="w-5 h-5 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                      </div>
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
