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
import { Input } from "@/components/ui/input";
import {
  Palette,
  Home,
  LogOut,
  Plus,
  Edit2,
  Globe,
  Lock,
  Trash2,
  Sparkles,
  Layers,
  LayoutTemplate,
  Cuboid,
  Search,
  Loader2,
} from "lucide-react";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Switch } from "@/components/ui/switch";
import { ReadOnlyVisualizer } from "@/components/visualizer/ReadOnlyVisualizer";
import { motion } from "framer-motion";
import { toast } from "sonner";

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

const DESIGNER_TABS = ["overview", "all-designs", "published"] as const;
type DesignerTab = (typeof DESIGNER_TABS)[number];

const TAB_ITEMS = [
  { id: "overview", label: "Overview", icon: Sparkles },
  { id: "all-designs", label: "All Designs", icon: LayoutTemplate },
  { id: "published", label: "Published", icon: Globe },
] as const;

type PendingItems = Record<string, boolean>;

function setPendingItem(
  setState: Dispatch<SetStateAction<PendingItems>>,
  key: string,
  isPending: boolean,
) {
  setState((prev) => {
    if (isPending) {
      return { ...prev, [key]: true };
    }

    const next = { ...prev };
    delete next[key];
    return next;
  });
}

async function getApiMessage(response: Response, fallback: string) {
  try {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const data = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (typeof data.message === "string" && data.message.trim()) {
        return data.message;
      }

      if (typeof data.error === "string" && data.error.trim()) {
        return data.error;
      }
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export default function DesignerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [designs, setDesigns] = useState<any[]>([]);
  const [loadingDesigns, setLoadingDesigns] = useState(true);
  const [activeTab, setActiveTab] = useState<DesignerTab>("overview");
  const [search, setSearch] = useState("");
  const [pendingPublishToggles, setPendingPublishToggles] =
    useState<PendingItems>({});
  const [pendingDesignDeletes, setPendingDesignDeletes] =
    useState<PendingItems>({});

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
      else {
        toast.error(await getApiMessage(res, "Failed to load designs."));
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load designs.");
    } finally {
      setLoadingDesigns(false);
    }
  };

  const togglePublish = async (id: string, currentStatus: boolean) => {
    if (pendingPublishToggles[id]) return;

    const design = designs.find((entry) => entry._id === id);
    const label = design?.name || "Design";
    const nextState = !currentStatus;
    const toastId = `designer-publish-${id}`;

    setPendingItem(setPendingPublishToggles, id, true);
    toast.loading(`${nextState ? "Publishing" : "Unpublishing"} ${label}...`, {
      id: toastId,
    });

    try {
      const res = await fetch(`/api/designs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: nextState }),
      });

      if (res.ok) {
        setDesigns((prev) =>
          prev.map((d) =>
            d._id === id ? { ...d, isPublished: nextState } : d,
          ),
        );

        toast.success(
          nextState ? `${label} is now public.` : `${label} is now private.`,
          { id: toastId },
        );
      } else {
        toast.error(await getApiMessage(res, "Failed to update design."), {
          id: toastId,
        });
      }
    } catch {
      toast.error("An error occurred while publishing.", { id: toastId });
    } finally {
      setPendingItem(setPendingPublishToggles, id, false);
    }
  };

  const deleteDesign = async (id: string) => {
    if (pendingDesignDeletes[id]) return;

    const design = designs.find((entry) => entry._id === id);
    const label = design?.name || "Design";
    const toastId = `designer-delete-${id}`;

    setPendingItem(setPendingDesignDeletes, id, true);
    toast.loading(`Deleting ${label}...`, { id: toastId });

    try {
      const res = await fetch(`/api/designs/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDesigns((prev) => prev.filter((d) => d._id !== id));
        toast.success(`${label} was deleted.`, { id: toastId });
      } else {
        toast.error(await getApiMessage(res, "Failed to delete design."), {
          id: toastId,
        });
      }
    } catch {
      toast.error("An error occurred while deleting the design.", {
        id: toastId,
      });
    } finally {
      setPendingItem(setPendingDesignDeletes, id, false);
    }
  };

  const publishedCount = designs.filter((design) => design.isPublished).length;
  const privateCount = designs.length - publishedCount;
  const filteredDesigns = designs.filter((design) =>
    design.name.toLowerCase().includes(search.toLowerCase()),
  );
  const visibleDesigns =
    activeTab === "published"
      ? filteredDesigns.filter((design) => design.isPublished)
      : filteredDesigns;
  const recentDesigns = [...designs]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, 5);

  const renderDesignGrid = (
    items: any[],
    emptyTitle: string,
    emptyDescription: string,
  ) => {
    if (loadingDesigns) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
      );
    }

    if (items.length === 0) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 gap-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
        >
          <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <LayoutTemplate className="w-8 h-8 text-white" />
          </div>
          <div className="text-center">
            <h3 className="text-zinc-900 dark:text-zinc-50 text-lg font-bold mb-1">
              {emptyTitle}
            </h3>
            <p className="text-zinc-500 text-sm">{emptyDescription}</p>
          </div>
          <Button
            onClick={() => router.push("/editor")}
            className="bg-linear-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Design
          </Button>
        </motion.div>
      );
    }

    return (
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {items.map((design) => (
          <motion.div variants={cardVariants} key={design._id}>
            <Card className="h-115 overflow-hidden flex flex-col group cursor-pointer border-zinc-200/60 dark:border-zinc-800/60 hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500 rounded-3xl bg-white dark:bg-zinc-900/50 backdrop-blur-sm">
              <div className="h-65 bg-slate-100 dark:bg-slate-900 border-b border-zinc-100 dark:border-zinc-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-zinc-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex pt-4 justify-center pointer-events-none">
                  <div className="flex items-center gap-2 bg-white/90 text-zinc-900 px-5 rounded-full font-semibold text-xs transform -translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-xl h-8">
                    <Edit2 className="w-3 h-3" />
                    Edit Design
                  </div>
                </div>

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

                {design.isPublished && (
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-green-700 dark:text-green-400 bg-green-100/90 dark:bg-green-900/50 border border-green-200/50 dark:border-green-700/30 z-10 backdrop-blur-sm">
                    <Globe className="w-3 h-3" />
                    Public
                  </div>
                )}

                <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/editor?id=${design._id}`);
                    }}
                    className="bg-linear-to-r from-orange-600 to-amber-500 text-white border-0 hover:from-orange-700 hover:to-amber-600 shadow-md"
                  >
                    <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pendingDesignDeletes[design._id]}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteDesign(design._id);
                    }}
                    className="bg-white/10 border-white/20 text-white hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-rose-300"
                  >
                    {pendingDesignDeletes[design._id] ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </div>

              <CardHeader className="p-6 pb-2">
                <CardTitle className="text-xl font-bold leading-tight line-clamp-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                  {design.name}
                </CardTitle>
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
                    disabled={pendingPublishToggles[design._id]}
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
    );
  };

  if (status === "loading" || !session || session.user.role !== "designer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-orange-500 to-amber-400 flex items-center justify-center animate-pulse">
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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 overflow-x-hidden">
      <header className="sticky top-0 z-50 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-orange-500 to-amber-400 flex items-center justify-center shrink-0">
              <Palette className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Creative Workspace
              </p>
              <p className="text-base font-bold text-zinc-900 dark:text-zinc-50 truncate">
                Designer Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge className="hidden sm:inline-flex bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium text-xs max-w-55 truncate">
              {session.user.name || session.user.email}
            </Badge>
            <Button
              onClick={() => router.push("/editor")}
              className="bg-linear-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 shadow-md shadow-orange-600/20 border-0 hover:-translate-y-0.5 transition-all"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Design
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/")}
              className="text-zinc-600 dark:text-zinc-400"
            >
              <Home className="w-4 h-4 mr-1.5" />
              Landing Page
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

      <div className="container mx-auto px-4 sm:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6 lg:gap-8">
          <aside className="lg:sticky lg:top-24 self-start space-y-4">
            <Card className="bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 py-0 shadow-sm">
              <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <CardTitle className="text-base">Navigation</CardTitle>
                <CardDescription>Switch dashboard sections</CardDescription>
              </CardHeader>
              <CardContent className="p-3 space-y-1">
                {TAB_ITEMS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === id
                        ? "bg-orange-50 text-orange-700 dark:bg-orange-900/25 dark:text-orange-300"
                        : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      {label}
                    </span>
                    {activeTab === id && (
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                    )}
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 py-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs uppercase tracking-wide text-zinc-500 mb-3">
                  Portfolio Stats
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Total Designs</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {designs.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Published</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {publishedCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Private</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {privateCount}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <section className="min-w-0 space-y-5">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm"
            >
              <motion.div
                variants={fadeUpVariants}
                className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
              >
                <div>
                  <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium px-3 py-1 text-[11px] uppercase tracking-wider">
                    <Sparkles className="h-3 w-3 mr-1.5" />
                    Your Portfolio
                  </Badge>
                  <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Design Management
                  </h1>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    Create, curate, and publish your room designs from one
                    place.
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-500">
                  <Layers className="w-3.5 h-3.5 text-orange-500" />
                  {designs.length} design{designs.length !== 1 ? "s" : ""}
                </div>
              </motion.div>
            </motion.div>

            <div className="lg:hidden">
              <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl overflow-x-auto">
                {TAB_ITEMS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                      activeTab === id
                        ? "bg-white dark:bg-zinc-800 text-orange-600 dark:text-orange-400 shadow-sm"
                        : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <main className="space-y-6">
              {activeTab === "overview" && (
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 xl:grid-cols-2 gap-6"
                >
                  <motion.div variants={cardVariants}>
                    <Card className="bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
                      <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>
                          Start new work and manage existing designs.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button
                          onClick={() => router.push("/editor")}
                          className="w-full justify-start bg-linear-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create New Design
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setActiveTab("all-designs")}
                          className="w-full justify-start"
                        >
                          <LayoutTemplate className="w-4 h-4 mr-2" />
                          View All Designs
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setActiveTab("published")}
                          className="w-full justify-start"
                        >
                          <Globe className="w-4 h-4 mr-2" />
                          Manage Published Designs
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div variants={cardVariants}>
                    <Card className="bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
                      <CardHeader>
                        <CardTitle>Recent Designs</CardTitle>
                        <CardDescription>
                          Latest updates in your portfolio.
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {loadingDesigns ? (
                          <div className="space-y-2">
                            {[1, 2, 3].map((i) => (
                              <div
                                key={i}
                                className="h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse"
                              />
                            ))}
                          </div>
                        ) : recentDesigns.length === 0 ? (
                          <p className="text-sm text-zinc-500">
                            No designs yet.
                          </p>
                        ) : (
                          <ul className="space-y-2">
                            {recentDesigns.map((design) => (
                              <li
                                key={design._id}
                                className="flex items-center justify-between py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50 truncate">
                                    {design.name}
                                  </p>
                                  <p className="text-xs text-zinc-400">
                                    {new Date(
                                      design.updatedAt,
                                    ).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </p>
                                </div>
                                <Badge
                                  variant="outline"
                                  className={
                                    design.isPublished
                                      ? "text-green-600"
                                      : "text-zinc-500"
                                  }
                                >
                                  {design.isPublished ? "Public" : "Private"}
                                </Badge>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                </motion.div>
              )}

              {(activeTab === "all-designs" || activeTab === "published") && (
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                  className="space-y-4"
                >
                  <motion.div
                    variants={fadeUpVariants}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                      {activeTab === "published"
                        ? "Published Designs"
                        : "All Designs"}
                    </h2>
                    <div className="relative w-full sm:w-72">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                      <Input
                        placeholder="Search designs..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </motion.div>
                  {renderDesignGrid(
                    visibleDesigns,
                    activeTab === "published"
                      ? "No published designs"
                      : "No matching designs",
                    activeTab === "published"
                      ? "Publish a design to see it here."
                      : "Try a different search or create a new design.",
                  )}
                </motion.div>
              )}
            </main>
          </section>
        </div>
      </div>
    </div>
  );
}
