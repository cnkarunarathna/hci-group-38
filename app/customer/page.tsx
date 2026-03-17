"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  User as UserIcon,
  Home,
  LogOut,
  X,
  Sparkles,
  Layers,
  Search,
  Heart,
  ShoppingBag,
  LayoutGrid,
  Bookmark,
  BookmarkCheck,
  CreditCard,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Store,
  Loader2,
} from "lucide-react";
import {
  useEffect,
  useState,
  useRef,
  useCallback,
  type Dispatch,
  type SetStateAction,
} from "react";
import { ReadOnlyVisualizer } from "@/components/visualizer/ReadOnlyVisualizer";
import { motion, AnimatePresence } from "framer-motion";
import {
  RoomConfig,
  FurnitureItem,
  RoomNode,
  DoorOpening,
} from "@/store/useStore";
import { toast } from "sonner";

import { LucideIcon } from "lucide-react";

interface Design {
  _id: string;
  name: string;
  updatedAt: string;
  roomConfig?: RoomConfig;
  rooms?: RoomNode[];
  doorOpenings?: DoorOpening[];
  furnitureLayout: FurnitureItem[];
  isPublished: boolean;
  userId?: { _id: string; name: string };
}

interface Order {
  _id: string;
  orderId: string;
  designName: string;
  amount: number;
  currency: string;
  status: "pending" | "success" | "failed" | "cancelled";
  createdAt: string;
  designId?: { _id: string; name: string };
}

const TABS = ["overview", "browse", "collections", "orders"] as const;
type Tab = (typeof TABS)[number];

const TAB_ITEMS: Array<{ id: Tab; label: string; icon: LucideIcon }> = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "browse", label: "Browse Designs", icon: Store },
  { id: "collections", label: "Collections", icon: Heart },
  { id: "orders", label: "Payment History", icon: CreditCard },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};
const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};
const cardAnim = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" as const },
  },
};

const STATUS_STYLES: Record<
  string,
  { icon: LucideIcon; color: string; label: string }
> = {
  success: {
    icon: CheckCircle2,
    color:
      "text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 border-green-200/50",
    label: "Paid",
  },
  pending: {
    icon: Clock,
    color:
      "text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200/50",
    label: "Pending",
  },
  failed: {
    icon: XCircle,
    color:
      "text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400 border-red-200/50",
    label: "Failed",
  },
  cancelled: {
    icon: AlertCircle,
    color:
      "text-zinc-500 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 border-zinc-200/50",
    label: "Cancelled",
  },
};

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

export default function CustomerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const [designs, setDesigns] = useState<Design[]>([]);
  const [loadingDesigns, setLoadingDesigns] = useState(true);
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const [collections, setCollections] = useState<Design[]>([]);
  const [loadingCollections, setLoadingCollections] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [pendingSaveToggles, setPendingSaveToggles] = useState<PendingItems>(
    {},
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [previewDesign, setPreviewDesign] = useState<Design | null>(null);

  /* ── auth guard ── */
  useEffect(() => {
    if (
      status === "unauthenticated" ||
      (session && session.user.role !== "customer")
    ) {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  /* ── data fetching ── */
  const fetchDesigns = useCallback(async () => {
    setLoadingDesigns(true);
    try {
      const res = await fetch("/api/designs?published=true");
      if (res.ok) setDesigns(await res.json());
      else {
        toast.error(await getApiMessage(res, "Failed to load designs."));
      }
    } catch (err) {
      console.error("Failed to fetch designs:", err);
      toast.error("Failed to load designs.");
    } finally {
      setLoadingDesigns(false);
    }
  }, []);

  const fetchCollections = useCallback(async () => {
    setLoadingCollections(true);
    try {
      const res = await fetch("/api/users/collections");
      if (res.ok) {
        const data: Design[] = await res.json();
        setCollections(data);
        setSavedIds(new Set(data.map((d) => d._id)));
      } else {
        toast.error(
          await getApiMessage(res, "Failed to load your collections."),
        );
      }
    } catch (err) {
      console.error("Failed to fetch collections:", err);
      toast.error("Failed to load your collections.");
    } finally {
      setLoadingCollections(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/users/orders");
      if (res.ok) setOrders(await res.json());
      else {
        toast.error(
          await getApiMessage(res, "Failed to load payment history."),
        );
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      toast.error("Failed to load payment history.");
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session.user.role === "customer") {
      fetchDesigns();
      fetchCollections();
      fetchOrders();
    }
  }, [status, session, fetchDesigns, fetchCollections, fetchOrders]);

  /* ── collection actions ── */
  const toggleSave = async (designId: string) => {
    if (pendingSaveToggles[designId]) return;

    const isSaved = savedIds.has(designId);
    const design = designs.find((d) => d._id === designId);
    const label = design?.name || "Design";
    const toastId = `customer-save-${designId}`;

    setPendingItem(setPendingSaveToggles, designId, true);
    toast.loading(
      `${isSaved ? "Removing" : "Saving"} ${label} ${
        isSaved ? "from" : "to"
      } collection...`,
      { id: toastId },
    );

    try {
      if (isSaved) {
        const res = await fetch(`/api/users/collections?designId=${designId}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          throw new Error(
            await getApiMessage(res, "Failed to remove from collection."),
          );
        }

        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(designId);
          return next;
        });
        setCollections((prev) => prev.filter((d) => d._id !== designId));
        toast.success(`${label} removed from your collection.`, {
          id: toastId,
        });
      } else {
        const res = await fetch("/api/users/collections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ designId }),
        });
        if (!res.ok) {
          throw new Error(
            await getApiMessage(res, "Failed to save to collection."),
          );
        }

        setSavedIds((prev) => new Set(prev).add(designId));
        if (design) setCollections((prev) => [design, ...prev]);
        toast.success(`${label} saved to your collection.`, { id: toastId });
      }
    } catch (err) {
      console.error("Failed to toggle save:", err);
      toast.error((err as Error).message || "Failed to update collection.", {
        id: toastId,
      });
    } finally {
      setPendingItem(setPendingSaveToggles, designId, false);
    }
  };

  /* ── derived data ── */
  const filtered = designs.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()),
  );

  const stats = {
    availableDesigns: designs.length,
    savedDesigns: savedIds.size,
    totalOrders: orders.length,
    successfulPayments: orders.filter((o) => o.status === "success").length,
  };

  /* ── loading / guard ── */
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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 overflow-x-hidden">
      {/* ======================== NAVBAR ======================== */}
      <header className="sticky top-0 z-50 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              My Dashboard
            </span>
            <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium text-xs hidden sm:inline-flex">
              <UserIcon className="w-3 h-3 mr-1" />
              {session.user.name || session.user.email}
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => router.push("/marketplace")}
              className="bg-gradient-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 shadow-md shadow-orange-600/20 border-0 hover:-translate-y-0.5 transition-all"
            >
              <Store className="w-4 h-4 mr-2" />
              Marketplace
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/")}
              className="text-zinc-600 dark:text-zinc-400"
              aria-label="Go to landing page"
            >
              <Home className="w-4 h-4 mr-1.5" />
              Landing Page
            </Button>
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

      <div className="container mx-auto px-4 sm:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6 lg:gap-8">
          <aside className="hidden lg:block lg:sticky lg:top-24 self-start space-y-4">
            <Card className="bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 py-0 shadow-sm">
              <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <CardTitle className="text-base pt-4">Navigation</CardTitle>
                <CardDescription>
                  Switch between customer modules
                </CardDescription>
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
                  Quick Stats
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Available Designs</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {stats.availableDesigns}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Saved Designs</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {stats.savedDesigns}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Total Orders</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {stats.totalOrders}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Successful Payments</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {stats.successfulPayments}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <section className="min-w-0 space-y-5">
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

            {/* ======================== MAIN CONTENT ======================== */}
            <main id="main-content" className="space-y-8">
              {/* ──── OVERVIEW TAB ──── */}
              {activeTab === "overview" && (
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="space-y-8"
                >
                  {/* Stats Cards */}
                  <motion.div
                    variants={fadeUp}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                  >
                    {[
                      {
                        label: "Available Designs",
                        value: stats.availableDesigns,
                        icon: Layers,
                        color: "from-orange-500 to-amber-400",
                      },
                      {
                        label: "Saved to Collection",
                        value: stats.savedDesigns,
                        icon: Heart,
                        color: "from-pink-500 to-rose-400",
                      },
                      {
                        label: "Total Orders",
                        value: stats.totalOrders,
                        icon: ShoppingBag,
                        color: "from-blue-500 to-cyan-400",
                      },
                      {
                        label: "Successful Payments",
                        value: stats.successfulPayments,
                        icon: CheckCircle2,
                        color: "from-green-500 to-emerald-400",
                      },
                    ].map((stat) => (
                      <Card
                        key={stat.label}
                        className="border-0 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-shadow"
                      >
                        <CardContent className="p-5 flex items-center gap-4">
                          <div
                            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center flex-shrink-0`}
                          >
                            <stat.icon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                              {stat.value}
                            </p>
                            <p className="text-xs text-zinc-500 font-medium">
                              {stat.label}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </motion.div>

                  {/* Quick Actions */}
                  <motion.div variants={fadeUp}>
                    <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-4">
                      Quick Actions
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <button
                        onClick={() => setActiveTab("browse")}
                        className="group flex items-center gap-4 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-orange-300 dark:hover:border-orange-800 hover:shadow-lg transition-all text-left"
                      >
                        <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
                          <Store className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-50 text-sm">
                            Browse Designs
                          </p>
                          <p className="text-xs text-zinc-500">
                            Explore published room layouts
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-orange-500 group-hover:translate-x-1 transition-all flex-shrink-0" />
                      </button>
                      <button
                        onClick={() => setActiveTab("collections")}
                        className="group flex items-center gap-4 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-pink-300 dark:hover:border-pink-800 hover:shadow-lg transition-all text-left"
                      >
                        <div className="w-10 h-10 rounded-xl bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center flex-shrink-0">
                          <Heart className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-50 text-sm">
                            My Collections
                          </p>
                          <p className="text-xs text-zinc-500">
                            View your saved favorites
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-pink-500 group-hover:translate-x-1 transition-all flex-shrink-0" />
                      </button>
                      <button
                        onClick={() => setActiveTab("orders")}
                        className="group flex items-center gap-4 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-blue-300 dark:hover:border-blue-800 hover:shadow-lg transition-all text-left"
                      >
                        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                          <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-50 text-sm">
                            Payment History
                          </p>
                          <p className="text-xs text-zinc-500">
                            View advance payment records
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all flex-shrink-0" />
                      </button>
                    </div>
                  </motion.div>

                  {/* Recent Collections Preview */}
                  {collections.length > 0 && (
                    <motion.div variants={fadeUp}>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                          Recently Saved
                        </h2>
                        <button
                          onClick={() => setActiveTab("collections")}
                          className="text-sm text-orange-600 dark:text-orange-400 font-medium hover:underline"
                        >
                          View all
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {collections.slice(0, 3).map((design) => (
                          <DesignCard
                            key={design._id}
                            design={design}
                            isSaved={savedIds.has(design._id)}
                            isSaving={Boolean(pendingSaveToggles[design._id])}
                            onToggleSave={toggleSave}
                            onPreview={setPreviewDesign}
                            onCheckout={(id) =>
                              router.push(`/marketplace/${id}`)
                            }
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Recent Orders Preview */}
                  {orders.length > 0 && (
                    <motion.div variants={fadeUp}>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                          Recent Payments
                        </h2>
                        <button
                          onClick={() => setActiveTab("orders")}
                          className="text-sm text-orange-600 dark:text-orange-400 font-medium hover:underline"
                        >
                          View all
                        </button>
                      </div>
                      <OrderTable orders={orders.slice(0, 5)} />
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* ──── BROWSE TAB ──── */}
              {activeTab === "browse" && (
                <div className="space-y-6">
                  {/* Search bar */}
                  <div className="relative w-full max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                    <input
                      ref={searchRef}
                      type="search"
                      placeholder="Search designs..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      aria-label="Search published designs"
                      className="w-full pl-9 pr-4 h-10 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-orange-500/40 shadow-sm"
                    />
                  </div>

                  {loadingDesigns ? (
                    <SkeletonGrid />
                  ) : filtered.length === 0 ? (
                    <EmptyState
                      icon={Store}
                      title={
                        search
                          ? "No designs match your search"
                          : "No designs published yet"
                      }
                      description={
                        search
                          ? "Try a different search term."
                          : "Check back soon — designers are creating beautiful layouts."
                      }
                      action={
                        search
                          ? {
                              label: "Clear search",
                              onClick: () => setSearch(""),
                            }
                          : undefined
                      }
                    />
                  ) : (
                    <motion.div
                      variants={stagger}
                      initial="hidden"
                      animate="visible"
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                      {filtered.map((design) => (
                        <motion.div key={design._id} variants={cardAnim}>
                          <DesignCard
                            design={design}
                            isSaved={savedIds.has(design._id)}
                            isSaving={Boolean(pendingSaveToggles[design._id])}
                            onToggleSave={toggleSave}
                            onPreview={setPreviewDesign}
                            onCheckout={(id) =>
                              router.push(`/marketplace/${id}`)
                            }
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </div>
              )}

              {/* ──── COLLECTIONS TAB ──── */}
              {activeTab === "collections" && (
                <div className="space-y-6">
                  {loadingCollections ? (
                    <SkeletonGrid />
                  ) : collections.length === 0 ? (
                    <EmptyState
                      icon={Heart}
                      title="No saved designs yet"
                      description="Browse published designs and save your favorites to your collection."
                      action={{
                        label: "Browse Designs",
                        onClick: () => setActiveTab("browse"),
                      }}
                    />
                  ) : (
                    <motion.div
                      variants={stagger}
                      initial="hidden"
                      animate="visible"
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                      {collections.map((design) => (
                        <motion.div key={design._id} variants={cardAnim}>
                          <DesignCard
                            design={design}
                            isSaved={true}
                            isSaving={Boolean(pendingSaveToggles[design._id])}
                            onToggleSave={toggleSave}
                            onPreview={setPreviewDesign}
                            onCheckout={(id) =>
                              router.push(`/marketplace/${id}`)
                            }
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </div>
              )}

              {/* ──── ORDERS TAB ──── */}
              {activeTab === "orders" && (
                <div className="space-y-6">
                  {loadingOrders ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="h-16 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : orders.length === 0 ? (
                    <EmptyState
                      icon={CreditCard}
                      title="No payment history yet"
                      description="When you make an advance payment for a design, it will appear here."
                      action={{
                        label: "Browse Marketplace",
                        onClick: () => router.push("/marketplace"),
                      }}
                    />
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <OrderTable orders={orders} />
                    </motion.div>
                  )}
                </div>
              )}
            </main>
          </section>
        </div>
      </div>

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
              <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800">
                <div>
                  <h2 className="text-white font-bold text-lg">
                    {previewDesign.name}
                  </h2>
                  <p className="text-zinc-400 text-xs">
                    {previewDesign.furnitureLayout?.length || 0} furniture item
                    {(previewDesign.furnitureLayout?.length || 0) !== 1
                      ? "s"
                      : ""}{" "}
                    · {previewDesign.roomConfig?.width}×
                    {previewDesign.roomConfig?.length} cm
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
              <div className="aspect-video w-full">
                {previewDesign && previewDesign.furnitureLayout && (
                  <ReadOnlyVisualizer
                    roomConfig={previewDesign.roomConfig}
                    rooms={previewDesign.rooms}
                    doorOpenings={previewDesign.doorOpenings}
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

/* ════════════════════════════════════════════════════════
   SUBCOMPONENTS
   ════════════════════════════════════════════════════════ */

function DesignCard({
  design,
  isSaved,
  isSaving,
  onToggleSave,
  onPreview,
  onCheckout,
}: {
  design: Design;
  isSaved: boolean;
  isSaving: boolean;
  onToggleSave: (id: string) => void;
  onPreview: (d: Design) => void;
  onCheckout: (id: string) => void;
}) {
  return (
    <div className="group relative">
      <motion.div
        whileHover={{ y: -5, transition: { duration: 0.25 } }}
        className="cursor-pointer"
      >
        <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-orange-900/5 transition-all duration-500">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-orange-500 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

          {/* 3D Preview */}
          <div
            className="aspect-video relative overflow-hidden bg-zinc-900"
            onClick={() => onPreview(design)}
          >
            {design && design.furnitureLayout && (
              <ReadOnlyVisualizer
                roomConfig={design.roomConfig}
                rooms={design.rooms}
                doorOpenings={design.doorOpenings}
                furnitureLayout={design.furnitureLayout || []}
                mini
              />
            )}
            <div className="absolute inset-0 bg-zinc-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10">
              <span className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white text-sm font-semibold shadow-lg">
                View 3D Preview
              </span>
            </div>
          </div>

          {/* Save button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(design._id);
            }}
            disabled={isSaving}
            aria-label={
              isSaved ? "Remove from collection" : "Save to collection"
            }
            className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/90 dark:bg-zinc-800/90 border border-zinc-200/50 dark:border-zinc-700/50 backdrop-blur-sm hover:scale-110 transition-transform disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 text-zinc-500 animate-spin" />
            ) : isSaved ? (
              <BookmarkCheck className="w-4 h-4 text-orange-500" />
            ) : (
              <Bookmark className="w-4 h-4 text-zinc-400" />
            )}
          </button>

          {/* Card body */}
          <div className="p-5">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-base truncate group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300 mb-1">
              {design.name}
            </h3>
            <div className="flex items-center justify-between mb-3">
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
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onCheckout(design._id);
              }}
              className="w-full bg-gradient-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 border-0 shadow-sm text-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
              View & Purchase
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function OrderTable({ orders }: { orders: Order[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
              <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-zinc-500">
                Order ID
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-zinc-500">
                Design
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-zinc-500">
                Amount
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-zinc-500">
                Status
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-zinc-500">
                Date
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const statusMeta =
                STATUS_STYLES[order.status] || STATUS_STYLES.pending;
              const StatusIcon = statusMeta.icon;
              return (
                <tr
                  key={order._id}
                  className="border-b border-zinc-100 dark:border-zinc-800 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  <td className="px-5 py-4 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    {order.orderId}
                  </td>
                  <td className="px-5 py-4 font-medium text-zinc-900 dark:text-zinc-100">
                    {order.designName ||
                      order.designId?.name ||
                      "Unknown Design"}
                  </td>
                  <td className="px-5 py-4 font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                    {order.currency}{" "}
                    {order.amount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusMeta.color}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {statusMeta.label}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-zinc-500 text-xs">
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-28 gap-5"
    >
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-xl shadow-orange-500/20">
        <Icon className="w-9 h-9 text-white" />
      </div>
      <div className="text-center">
        <h3 className="text-zinc-900 dark:text-zinc-50 text-xl font-bold mb-1">
          {title}
        </h3>
        <p className="text-zinc-500 text-sm">{description}</p>
      </div>
      {action && (
        <Button variant="outline" onClick={action.onClick} className="text-sm">
          {action.label}
        </Button>
      )}
    </motion.div>
  );
}

function SkeletonGrid() {
  return (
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
  );
}
