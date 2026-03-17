"use client";

import { useEffect, useMemo, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  Check,
  Columns3,
  CreditCard,
  Eye,
  EyeOff,
  Layers3,
  ShoppingCart,
  Sparkles,
  Box,
  LayoutGrid,
  Palette,
  RotateCcw,
  Wand2,
  X,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { ReadOnlyVisualizer } from "@/components/visualizer/ReadOnlyVisualizer";
import { motion } from "framer-motion";
import {
  DoorOpening,
  FurnitureItem,
  RoomConfig,
  RoomNode,
} from "@/store/useStore";

type DesignResponse = {
  _id: string;
  name: string;
  roomConfig?: RoomConfig;
  rooms?: RoomNode[];
  doorOpenings?: DoorOpening[];
  furnitureLayout: FurnitureItem[];
  userId?: { name?: string };
  updatedAt?: string;
};

const ITEM_PRICES: Record<string, number> = {
  Sofa: 899,
  "Side Table": 120,
  Cabinet: 450,
  "Dining Table": 699,
  "Coffee Table": 299,
  Plant: 45,
  "Double Bed": 1299,
  Bookshelf: 250,
  "Floor Lamp": 150,
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 },
  },
};

const ROOM_STYLE_PRESETS = [
  {
    id: "airy-gallery",
    label: "Airy Gallery",
    floor: "#e7e5e4",
    wall: "#fafaf9",
  },
  {
    id: "warm-wood",
    label: "Warm Wood",
    floor: "#c08457",
    wall: "#f5efe6",
  },
  {
    id: "urban-contrast",
    label: "Urban Contrast",
    floor: "#52525b",
    wall: "#e4e4e7",
  },
  {
    id: "sage-soft",
    label: "Soft Sage",
    floor: "#b8c1a3",
    wall: "#eef2e6",
  },
] as const;

const FURNITURE_COLOR_PRESETS = [
  { id: "designer", label: "Original", color: null },
  { id: "linen", label: "Linen", color: "#e7e5e4" },
  { id: "walnut", label: "Walnut", color: "#7c4a2d" },
  { id: "charcoal", label: "Charcoal", color: "#3f3f46" },
  { id: "olive", label: "Olive", color: "#7a8b5a" },
  { id: "sand", label: "Sand", color: "#d6c3a1" },
] as const;

const CUSTOMIZER_SECTIONS = [
  { id: "presets", label: "Presets", icon: Layers3 },
  { id: "rooms", label: "Rooms", icon: LayoutGrid },
  { id: "furniture", label: "Furniture", icon: Box },
] as const;

const PREVIEW_MODES = [
  { id: "custom", label: "Customized", icon: Eye },
  { id: "original", label: "Original", icon: EyeOff },
  { id: "split", label: "Compare", icon: Columns3 },
] as const;

const CUSTOMIZER_SECTION_COPY = {
  presets: {
    eyebrow: "Palette Direction",
    title: "Build a cohesive mood fast",
    description:
      "Start with full-room palettes and bulk furniture accents before refining individual elements.",
  },
  rooms: {
    eyebrow: "Surface Finishes",
    title: "Tune each room intentionally",
    description:
      "Adjust floor and wall colors per room while keeping the overall composition balanced.",
  },
  furniture: {
    eyebrow: "Accent Styling",
    title: "Shape the furniture personality",
    description:
      "Use grouped or per-item accents to create contrast, warmth, or a cleaner monochrome look.",
  },
} as const;

function getOriginalRoom(designData: DesignResponse, roomId: string) {
  return (
    createInitialRooms(designData).find((room) => room.id === roomId) ?? null
  );
}

function getOriginalFurniture(designData: DesignResponse, furnitureId: string) {
  return (
    designData.furnitureLayout.find((item) => item.id === furnitureId) ?? null
  );
}

function createInitialRooms(designData: DesignResponse): RoomNode[] {
  if (designData.rooms && designData.rooms.length > 0) {
    return designData.rooms.map((room) => ({ ...room }));
  }

  return [
    {
      id: "room-1",
      name: "Room 1",
      x: 0,
      y: 0,
      width: designData.roomConfig?.width || 500,
      length: designData.roomConfig?.length || 500,
      shape: designData.roomConfig?.shape || "rectangular",
      colorScheme: designData.roomConfig?.colorScheme || "#e2e8f0",
      wallColor: designData.roomConfig?.wallColor || "#f1f5f9",
      shading: designData.roomConfig?.shading || "standard",
    },
  ];
}

export default function GalleryDesignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const [design, setDesign] = useState<DesignResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [customFurnitureLayout, setCustomFurnitureLayout] = useState<
    FurnitureItem[]
  >([]);
  const [customRooms, setCustomRooms] = useState<RoomNode[]>([]);

  // Payhere
  const [payhereHash, setPayhereHash] = useState("");
  const [merchantId, setMerchantId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutOrderId, setCheckoutOrderId] = useState("");
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [activeCustomizerSection, setActiveCustomizerSection] = useState<
    "presets" | "rooms" | "furniture"
  >("presets");
  const [previewMode, setPreviewMode] = useState<
    "custom" | "original" | "split"
  >("custom");

  // Unwrap params using React.use for Next.js 15 compatibility
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  useEffect(() => {
    fetchDesign();
  }, [id]);

  useEffect(() => {
    if (!isCustomizerOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsCustomizerOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isCustomizerOpen]);

  const paletteSwatches = useMemo(() => {
    if (!design) return [];
    const layout =
      customFurnitureLayout.length > 0
        ? customFurnitureLayout
        : design.furnitureLayout || [];
    const rooms =
      customRooms.length > 0 ? customRooms : createInitialRooms(design);
    const orderedColors = [
      ...rooms.flatMap((room) => [room.colorScheme, room.wallColor]),
      ...layout.map((item) => item.color),
    ].filter(Boolean);
    return Array.from(new Set(orderedColors)).slice(0, 10);
  }, [design, customFurnitureLayout, customRooms]);

  const fetchDesign = async () => {
    try {
      const res = await fetch(`/api/designs/${id}`);
      if (res.ok) {
        const data: DesignResponse = await res.json();
        setDesign(data);
        setCustomFurnitureLayout(
          (data.furnitureLayout || []).map((item) => ({
            ...item,
            overrideTextures: item.overrideTextures
              ? { ...item.overrideTextures }
              : undefined,
          })),
        );
        setCustomRooms(createInitialRooms(data));
      } else {
        router.push("/marketplace");
      }
    } catch (error) {
      console.error("Failed to fetch design:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (!session) {
      alert("Please sign in as a customer to purchase.");
      router.push("/login");
      return;
    }

    if (!design) {
      alert(
        "Design details are unavailable right now. Please reload and try again.",
      );
      return;
    }

    setIsProcessing(true);
    const orderId = `ORD-${Date.now()}`;
    setCheckoutOrderId(orderId);
    const advanceAmount = calculateTotal() * 0.1;
    const amount = advanceAmount.toFixed(2);

    try {
      // Create order record before redirecting to payment
      await fetch("/api/users/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          designId: id,
          orderId,
          amount: advanceAmount,
          currency: "LKR",
          designName: design.name,
          customizationSnapshot: {
            baseDesignUpdatedAt: design.updatedAt,
            roomColors: activeRooms.map((room) => ({
              roomId: room.id,
              roomName: room.name,
              floorColor: room.colorScheme,
              wallColor: room.wallColor,
            })),
            furnitureColors: activeFurnitureLayout.map((item) => ({
              furnitureId: item.id,
              type: item.type,
              color: item.color,
              textured: item.textured ?? false,
              texturePresetSlug: item.texturePresetSlug,
            })),
          },
        }),
      });

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: orderId,
          amount,
          currency: "LKR",
        }),
      });

      const { hash, merchant_id } = await res.json();
      setPayhereHash(hash);
      setMerchantId(merchant_id);

      // Submit the form programmably after setting state
      setTimeout(() => {
        const form = document.getElementById("payhere-form") as HTMLFormElement;
        if (form) form.submit();
        setIsProcessing(false);
      }, 500);
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
      alert("Checkout failed. Please try again.");
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-t-2 border-orange-500 animate-spin" />
          <p className="text-zinc-500 font-medium">
            Loading layout blueprints...
          </p>
        </div>
      </div>
    );

  if (!design)
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-500">
        Design not found
      </div>
    );

  const activeFurnitureLayout =
    customFurnitureLayout.length > 0
      ? customFurnitureLayout
      : design.furnitureLayout || [];

  const activeRooms =
    customRooms.length > 0 ? customRooms : createInitialRooms(design);

  const updateRoomColors = (
    roomId: string,
    updates: Pick<RoomNode, "colorScheme" | "wallColor">,
  ) => {
    setCustomRooms((prev) =>
      prev.map((room) => (room.id === roomId ? { ...room, ...updates } : room)),
    );
  };

  const updateFurnitureColor = (furnitureId: string, color: string) => {
    setCustomFurnitureLayout((prev) =>
      prev.map((item) => (item.id === furnitureId ? { ...item, color } : item)),
    );
  };

  const updateFurnitureTypeColor = (type: string, color: string) => {
    setCustomFurnitureLayout((prev) =>
      prev.map((item) => (item.type === type ? { ...item, color } : item)),
    );
  };

  const applyRoomPreset = (floorColor: string, wallColor: string) => {
    setCustomRooms((prev) =>
      prev.map((room) => ({
        ...room,
        colorScheme: floorColor,
        wallColor,
      })),
    );
  };

  const resetRoom = (roomId: string) => {
    const original = getOriginalRoom(design, roomId);
    if (!original) return;

    setCustomRooms((prev) =>
      prev.map((room) =>
        room.id === roomId
          ? {
              ...room,
              colorScheme: original.colorScheme,
              wallColor: original.wallColor,
            }
          : room,
      ),
    );
  };

  const resetFurniture = (furnitureId: string) => {
    const original = getOriginalFurniture(design, furnitureId);
    if (!original) return;

    setCustomFurnitureLayout((prev) =>
      prev.map((item) =>
        item.id === furnitureId ? { ...item, color: original.color } : item,
      ),
    );
  };

  const resetCustomizations = () => {
    setCustomFurnitureLayout(
      (design.furnitureLayout || []).map((item) => ({
        ...item,
        overrideTextures: item.overrideTextures
          ? { ...item.overrideTextures }
          : undefined,
      })),
    );
    setCustomRooms(createInitialRooms(design));
  };

  const changedFurnitureCount = activeFurnitureLayout.filter((item) => {
    const original = getOriginalFurniture(design, item.id);
    return !!original && original.color !== item.color;
  }).length;

  const changedRoomCount = activeRooms.filter((room) => {
    const original = getOriginalRoom(design, room.id);
    return (
      !!original &&
      (original.colorScheme !== room.colorScheme ||
        original.wallColor !== room.wallColor)
    );
  }).length;

  const customizedItemsCount = changedFurnitureCount + changedRoomCount;

  const originalRooms = createInitialRooms(design);
  const originalFurnitureLayout = design.furnitureLayout || [];

  const changedRooms = activeRooms
    .map((room) => {
      const original = getOriginalRoom(design, room.id);
      if (
        !original ||
        (original.colorScheme === room.colorScheme &&
          original.wallColor === room.wallColor)
      ) {
        return null;
      }

      return {
        id: room.id,
        name: room.name,
        floorColor: room.colorScheme,
        wallColor: room.wallColor,
      };
    })
    .filter(Boolean) as Array<{
    id: string;
    name: string;
    floorColor: string;
    wallColor: string;
  }>;

  const changedFurniture = activeFurnitureLayout
    .map((item, index) => {
      const original = getOriginalFurniture(design, item.id);
      if (!original || original.color === item.color) {
        return null;
      }

      return {
        id: item.id,
        label: `${item.type} ${index + 1}`,
        color: item.color,
      };
    })
    .filter(Boolean) as Array<{ id: string; label: string; color: string }>;

  const furnitureTypeGroups = Object.values(
    activeFurnitureLayout.reduce(
      (acc, item) => {
        const original = getOriginalFurniture(design, item.id);
        if (!acc[item.type]) {
          acc[item.type] = {
            type: item.type,
            count: 0,
            colors: new Set<string>(),
            defaultColor: original?.color ?? item.color,
          };
        }

        acc[item.type].count += 1;
        acc[item.type].colors.add(item.color);
        return acc;
      },
      {} as Record<
        string,
        {
          type: string;
          count: number;
          colors: Set<string>;
          defaultColor: string;
        }
      >,
    ),
  );

  const activeSectionCopy = CUSTOMIZER_SECTION_COPY[activeCustomizerSection];

  const cartItems = activeFurnitureLayout.reduce(
    (acc: { type: string; quantity: number; price: number }[], item) => {
      const existing = acc.find((i) => i.type === item.type);
      if (existing) {
        existing.quantity += 1;
      } else {
        acc.push({
          type: item.type,
          quantity: 1,
          price: ITEM_PRICES[item.type] || 200,
        });
      }
      return acc;
    },
    [],
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const tax = subtotal * 0.08;
  const calculateTotal = () => subtotal + tax;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-6 md:px-12 selection:bg-orange-500/30">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => router.push("/marketplace")}
            className="gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 rounded-full pl-3 pr-5 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Marketplace
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Left Column - Design Info & Visualizer */}
          <motion.div
            className="lg:col-span-2 space-y-8"
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: { opacity: 1, transition: { staggerChildren: 0.15 } },
            }}
          >
            <motion.div
              variants={fadeUp}
              className="bg-white dark:bg-zinc-900/50 backdrop-blur-md rounded-3xl p-8 lg:p-10 border border-zinc-200/60 dark:border-zinc-800/60 shadow-xl shadow-zinc-200/20 dark:shadow-none"
            >
              <div className="flex flex-wrap items-start justify-between gap-6 mb-8 border-b border-zinc-100 dark:border-zinc-800/80 pb-8">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 text-orange-600 dark:text-orange-400 text-[11px] font-bold uppercase tracking-widest">
                    <Sparkles className="w-3 h-3" />
                    Verified Blueprint
                  </div>
                  <h1 className="text-3xl lg:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                    {design.name}
                  </h1>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="w-8 h-8 rounded-full bg-linear-to-tr from-orange-400 to-amber-300 flex items-center justify-center text-white text-xs font-bold shadow-inner">
                      {design.userId?.name?.charAt(0) || "U"}
                    </div>
                    <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      Designed by{" "}
                      <span className="text-zinc-900 dark:text-zinc-200 font-bold">
                        {design.userId?.name || "Unknown"}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative h-100 md:h-125 lg:h-150 rounded-2xl overflow-hidden bg-slate-900 shadow-2xl shadow-slate-900/20 ring-1 ring-zinc-200 dark:ring-zinc-800 group">
                {design?.furnitureLayout ? (
                  <ReadOnlyVisualizer
                    roomConfig={design.roomConfig}
                    rooms={activeRooms}
                    doorOpenings={design.doorOpenings}
                    furnitureLayout={activeFurnitureLayout}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900 border-2 border-dashed border-slate-700 m-4 rounded-xl">
                    <div className="text-slate-500 font-medium tracking-wide">
                      Loading 3D Engine...
                    </div>
                  </div>
                )}

                <div className="absolute left-4 bottom-4 z-20 flex items-center gap-3">
                  <Button
                    type="button"
                    onClick={() => {
                      setActiveCustomizerSection("presets");
                      setPreviewMode("custom");
                      setIsCustomizerOpen(true);
                    }}
                    className="rounded-full bg-white/95 text-zinc-900 hover:bg-white shadow-lg border border-white/70 backdrop-blur-md"
                  >
                    <Wand2 className="w-4 h-4" />
                    Customize This Design
                  </Button>
                  <Badge className="rounded-full bg-black/45 text-white border-white/15 backdrop-blur-md px-3 py-1">
                    {customizedItemsCount} live changes
                  </Badge>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800/60 flex flex-col justify-center">
                  <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-2">
                    <LayoutGrid className="w-4 h-4" />
                    <p className="text-xs font-bold uppercase tracking-wider">
                      Room Dimensions
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-mono tracking-tight">
                    {design.roomConfig?.width}m × {design.roomConfig?.length}m
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800/60 flex flex-col justify-center">
                  <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-2">
                    <Box className="w-4 h-4" />
                    <p className="text-xs font-bold uppercase tracking-wider">
                      Furnishings Set
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                    {activeFurnitureLayout.length} Items
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - Checkout Panel */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <Card className="sticky top-24 overflow-hidden border-orange-200 dark:border-orange-900/30 shadow-2xl shadow-orange-500/10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl rounded-3xl">
              <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-orange-500 to-amber-400" />
              <CardContent className="p-6 sm:p-8">
                <div className="flex justify-between items-start mb-6 border-b border-zinc-100 dark:border-zinc-800/80 pb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <ShoppingCart className="w-5 h-5 text-orange-500" />
                      <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                        Checkout
                      </h2>
                    </div>
                    <p className="text-sm text-zinc-500 max-w-50">
                      Secure your reservation for this blueprint.
                    </p>
                  </div>
                  <div className="bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 px-3 py-1 rounded-full text-xs font-bold border border-orange-100 dark:border-orange-900/30">
                    10% Advance
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-3 block">
                      Included Furniture
                    </h3>
                    <div className="max-h-75 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-700">
                      {cartItems.map((item, idx: number) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-xs font-medium text-zinc-500 group-hover:bg-orange-50 dark:group-hover:bg-orange-900/20 group-hover:text-orange-600 transition-colors">
                              x{item.quantity}
                            </div>
                            <span className="font-semibold text-sm text-zinc-700 dark:text-zinc-300">
                              {item.type}
                            </span>
                          </div>
                          <span className="font-mono text-sm font-medium text-zinc-500">
                            LKR {(item.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-100 dark:border-zinc-800/80 space-y-3">
                    <div className="flex justify-between text-sm text-zinc-500 font-medium">
                      <span>Total Blueprint Value</span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-300">
                        LKR{" "}
                        {calculateTotal().toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-end">
                      <span className="font-bold text-zinc-900 dark:text-white">
                        Amount Due Today
                      </span>
                      <span className="font-mono text-2xl font-black text-transparent bg-clip-text bg-linear-to-r from-orange-600 to-amber-500">
                        LKR{" "}
                        {(calculateTotal() * 0.1).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <form
                  id="payhere-form"
                  method="post"
                  action="https://sandbox.payhere.lk/pay/checkout"
                  className="mt-8"
                >
                  <input type="hidden" name="merchant_id" value={merchantId} />
                  <input
                    type="hidden"
                    name="return_url"
                    value={`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/customer`}
                  />
                  <input
                    type="hidden"
                    name="cancel_url"
                    value={`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/marketplace/${id}`}
                  />
                  <input
                    type="hidden"
                    name="notify_url"
                    value={`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/payhere/notify`}
                  />

                  <input
                    type="hidden"
                    name="order_id"
                    value={checkoutOrderId}
                  />
                  <input
                    type="hidden"
                    name="items"
                    value={`Advance for ${design.name}`}
                  />
                  <input type="hidden" name="currency" value="LKR" />
                  <input
                    type="hidden"
                    name="amount"
                    value={(calculateTotal() * 0.1).toFixed(2)}
                  />

                  <input
                    type="hidden"
                    name="first_name"
                    value={session?.user?.name?.split(" ")[0] || "Guest"}
                  />
                  <input
                    type="hidden"
                    name="last_name"
                    value={session?.user?.name?.split(" ")[1] || "User"}
                  />
                  <input
                    type="hidden"
                    name="email"
                    value={session?.user?.email || "guest@example.com"}
                  />
                  <input type="hidden" name="phone" value="0771234567" />
                  <input
                    type="hidden"
                    name="address"
                    value="No.1, Galle Road"
                  />
                  <input type="hidden" name="city" value="Colombo" />
                  <input type="hidden" name="country" value="Sri Lanka" />
                  <input type="hidden" name="hash" value={payhereHash} />

                  <Button
                    type="button"
                    onClick={handleCheckout}
                    disabled={isProcessing}
                    className="w-full h-14 text-base shadow-xl shadow-orange-500/20 font-bold bg-linear-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white gap-2 rounded-xl border-0 transition-all hover:scale-[1.02]"
                  >
                    <CreditCard className="w-5 h-5" />
                    {isProcessing ? "Processing Hash..." : "Proceed to Payment"}
                  </Button>
                  <p className="text-[10px] text-center text-zinc-400 mt-4 uppercase tracking-widest font-semibold flex items-center justify-center gap-2">
                    <Sparkles className="w-3 h-3" /> SECURE CHECKOUT BY PAYHERE
                  </p>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {isCustomizerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6">
          <button
            type="button"
            aria-label="Close customization window"
            onClick={() => setIsCustomizerOpen(false)}
            className="absolute inset-0 bg-zinc-950/70 backdrop-blur-sm"
          />

          <div className="relative z-10 w-full max-w-7xl h-[92vh] overflow-hidden rounded-[2rem] border border-white/10 bg-white dark:bg-zinc-950 shadow-2xl shadow-black/30">
            <div className="grid h-full grid-cols-1 xl:grid-cols-[390px_minmax(0,1fr)]">
              <aside className="border-b xl:border-b-0 xl:border-r border-zinc-200 dark:border-zinc-800 bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(250,250,249,0.94)_45%,rgba(244,244,245,0.9)_100%)] dark:bg-[linear-gradient(180deg,rgba(24,24,27,0.98)_0%,rgba(24,24,27,0.94)_40%,rgba(17,24,39,0.96)_100%)] backdrop-blur-md overflow-y-auto">
                <div className="sticky top-0 z-10 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/95 dark:bg-zinc-900/95 backdrop-blur-md px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.24em] text-zinc-400 mb-2">
                        Customization Studio
                      </p>
                      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                        <Palette className="w-5 h-5 text-orange-500" />
                        Customize This Design
                      </h2>
                      <p className="text-sm text-zinc-500 mt-2">
                        Adjust finishes on the left while reviewing the live 3D
                        result on the right.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsCustomizerOpen(false)}
                      className="rounded-full"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className="rounded-full px-3 py-1 bg-white/80 dark:bg-zinc-900/80"
                    >
                      {customizedItemsCount} total changes
                    </Badge>
                    <Badge
                      variant="outline"
                      className="rounded-full px-3 py-1 bg-white/80 dark:bg-zinc-900/80"
                    >
                      {changedRoomCount} room updates
                    </Badge>
                    <Badge
                      variant="outline"
                      className="rounded-full px-3 py-1 bg-white/80 dark:bg-zinc-900/80"
                    >
                      {changedFurnitureCount} furniture accents
                    </Badge>
                  </div>
                </div>

                <div className="p-5 space-y-6">
                  <div className="relative overflow-hidden rounded-[1.75rem] border border-orange-200/60 dark:border-orange-500/15 bg-[linear-gradient(135deg,#fff7ed_0%,#ffedd5_28%,#ffffff_100%)] dark:bg-[linear-gradient(135deg,rgba(251,146,60,0.16)_0%,rgba(39,39,42,0.96)_42%,rgba(9,9,11,1)_100%)] p-5 shadow-lg shadow-orange-500/10">
                    <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-orange-300/20 blur-3xl" />
                    <div className="relative">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-500/80 dark:text-orange-300/80 mb-2">
                        {activeSectionCopy.eyebrow}
                      </p>
                      <h3 className="text-lg font-semibold text-zinc-950 dark:text-white max-w-xs leading-tight">
                        {activeSectionCopy.title}
                      </h3>
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300/80 leading-relaxed max-w-sm">
                        {activeSectionCopy.description}
                      </p>

                      <div className="mt-5 flex items-end justify-between gap-4">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-400 dark:text-white/35 font-bold mb-2">
                            Active palette
                          </p>
                          <div className="flex items-center gap-2 flex-wrap">
                            {paletteSwatches.slice(0, 6).map((color, index) => (
                              <span
                                key={`${color}-${index}`}
                                className="h-7 w-7 rounded-full border-2 border-white/80 shadow-sm"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-400 dark:text-white/35 font-bold">
                            Designer
                          </p>
                          <p className="mt-2 text-sm font-semibold text-zinc-900 dark:text-white">
                            {design.userId?.name || "Unknown"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/90 dark:bg-zinc-950/70 p-2 grid grid-cols-3 gap-2 shadow-sm">
                    {CUSTOMIZER_SECTIONS.map((section) => {
                      const Icon = section.icon;
                      const active = activeCustomizerSection === section.id;

                      return (
                        <button
                          key={section.id}
                          type="button"
                          onClick={() => setActiveCustomizerSection(section.id)}
                          className={`rounded-xl px-3 py-3 text-left transition-all ${
                            active
                              ? "bg-orange-600 text-white shadow-lg shadow-orange-600/20 -translate-y-0.5"
                              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <Icon className="w-4 h-4" />
                            <span className="text-sm font-semibold">
                              {section.label}
                            </span>
                          </div>
                          <p
                            className={`text-[11px] leading-relaxed ${active ? "text-white/80" : "text-zinc-400 dark:text-zinc-500"}`}
                          >
                            {section.id === "presets"
                              ? "Fast direction"
                              : section.id === "rooms"
                                ? "Surface control"
                                : "Accent styling"}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/90 dark:bg-zinc-950/70 p-4 shadow-sm">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-400 font-bold mb-2">
                        Step 1
                      </p>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        Set the direction
                      </p>
                      <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                        Start broad with room palettes and grouped accents.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/90 dark:bg-zinc-950/70 p-4 shadow-sm">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-400 font-bold mb-2">
                        Step 2
                      </p>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        Refine details
                      </p>
                      <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                        Fine-tune rooms and individual furniture for contrast.
                      </p>
                    </div>
                  </div>

                  {activeCustomizerSection === "presets" && (
                    <>
                      <section className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/80 dark:bg-zinc-950/60 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                          <div>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                              Quick room presets
                            </p>
                            <p className="text-xs text-zinc-500 mt-1">
                              Apply coordinated floor and wall combinations to
                              all rooms in one click.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {ROOM_STYLE_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() =>
                                applyRoomPreset(preset.floor, preset.wall)
                              }
                              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3 text-left transition-all hover:border-orange-300 hover:shadow-md"
                            >
                              <div className="flex items-center gap-2 mb-3">
                                <div
                                  className="h-9 flex-1 rounded-xl border border-white/70"
                                  style={{ backgroundColor: preset.floor }}
                                />
                                <div
                                  className="h-9 flex-1 rounded-xl border border-white/70"
                                  style={{ backgroundColor: preset.wall }}
                                />
                              </div>
                              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                {preset.label}
                              </p>
                              <p className="text-[11px] text-zinc-500 mt-1">
                                Floor {preset.floor} · Walls {preset.wall}
                              </p>
                            </button>
                          ))}
                        </div>
                      </section>

                      <section className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/80 dark:bg-zinc-950/60 p-4">
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                              Bulk furniture accents
                            </p>
                            <p className="text-xs text-zinc-500 mt-1">
                              Apply one accent color to every item of the same
                              type.
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className="rounded-full px-3 py-1"
                          >
                            {furnitureTypeGroups.length} groups
                          </Badge>
                        </div>

                        <div className="space-y-3">
                          {furnitureTypeGroups.map((group) => (
                            <div
                              key={group.type}
                              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3"
                            >
                              <div className="flex items-center justify-between gap-3 mb-3">
                                <div>
                                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    {group.type}
                                  </p>
                                  <p className="text-[11px] text-zinc-500 mt-1">
                                    {group.count} items · {group.colors.size}{" "}
                                    active accents
                                  </p>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    updateFurnitureTypeColor(
                                      group.type,
                                      group.defaultColor,
                                    )
                                  }
                                  className="rounded-full text-zinc-500"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  Reset group
                                </Button>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {FURNITURE_COLOR_PRESETS.map((preset) => {
                                  const presetColor =
                                    preset.color ?? group.defaultColor;
                                  return (
                                    <button
                                      key={`${group.type}-${preset.id}`}
                                      type="button"
                                      onClick={() =>
                                        updateFurnitureTypeColor(
                                          group.type,
                                          presetColor,
                                        )
                                      }
                                      className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[11px] font-medium text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                                    >
                                      <span
                                        className="h-3.5 w-3.5 rounded-full border border-white/70"
                                        style={{ backgroundColor: presetColor }}
                                      />
                                      {preset.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    </>
                  )}

                  {activeCustomizerSection === "rooms" && (
                    <section className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                          Room Surfaces
                        </h3>
                        <Badge
                          variant="outline"
                          className="rounded-full px-3 py-1"
                        >
                          {activeRooms.length} rooms
                        </Badge>
                      </div>
                      <div className="space-y-3">
                        {activeRooms.map((room) => (
                          <section
                            key={room.id}
                            className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800/70 p-4"
                          >
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div>
                                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                                  {room.name}
                                </p>
                                <p className="text-[11px] text-zinc-500 mt-1">
                                  Set a distinct floor and wall mood for this
                                  room.
                                </p>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => resetRoom(room.id)}
                                className="rounded-full text-zinc-500"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Reset room
                              </Button>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                              <label className="text-xs font-medium text-zinc-500 space-y-1 block">
                                <span>Floor</span>
                                <div className="flex items-center gap-3 rounded-xl border border-zinc-200 dark:border-zinc-700 px-3 py-2 bg-zinc-50 dark:bg-zinc-950">
                                  <input
                                    type="color"
                                    value={room.colorScheme}
                                    onChange={(e) =>
                                      updateRoomColors(room.id, {
                                        colorScheme: e.target.value,
                                        wallColor: room.wallColor,
                                      })
                                    }
                                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent"
                                  />
                                  <div>
                                    <p className="text-[11px] uppercase tracking-wide text-zinc-400">
                                      Current floor
                                    </p>
                                    <span className="font-mono text-[11px] uppercase text-zinc-600 dark:text-zinc-300">
                                      {room.colorScheme}
                                    </span>
                                  </div>
                                </div>
                              </label>
                              <label className="text-xs font-medium text-zinc-500 space-y-1 block">
                                <span>Walls</span>
                                <div className="flex items-center gap-3 rounded-xl border border-zinc-200 dark:border-zinc-700 px-3 py-2 bg-zinc-50 dark:bg-zinc-950">
                                  <input
                                    type="color"
                                    value={room.wallColor}
                                    onChange={(e) =>
                                      updateRoomColors(room.id, {
                                        colorScheme: room.colorScheme,
                                        wallColor: e.target.value,
                                      })
                                    }
                                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent"
                                  />
                                  <div>
                                    <p className="text-[11px] uppercase tracking-wide text-zinc-400">
                                      Current wall
                                    </p>
                                    <span className="font-mono text-[11px] uppercase text-zinc-600 dark:text-zinc-300">
                                      {room.wallColor}
                                    </span>
                                  </div>
                                </div>
                              </label>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                              {ROOM_STYLE_PRESETS.map((preset) => {
                                const isActive =
                                  room.colorScheme === preset.floor &&
                                  room.wallColor === preset.wall;

                                return (
                                  <button
                                    key={`${room.id}-${preset.id}`}
                                    type="button"
                                    onClick={() =>
                                      updateRoomColors(room.id, {
                                        colorScheme: preset.floor,
                                        wallColor: preset.wall,
                                      })
                                    }
                                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                                      isActive
                                        ? "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300"
                                        : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                                    }`}
                                  >
                                    <span
                                      className="h-3 w-3 rounded-full border border-white/70"
                                      style={{ backgroundColor: preset.floor }}
                                    />
                                    <span
                                      className="h-3 w-3 rounded-full border border-white/70"
                                      style={{ backgroundColor: preset.wall }}
                                    />
                                    {preset.label}
                                    {isActive && <Check className="w-3 h-3" />}
                                  </button>
                                );
                              })}
                            </div>
                          </section>
                        ))}
                      </div>
                    </section>
                  )}

                  {activeCustomizerSection === "furniture" && (
                    <section className="space-y-3 pb-6">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                          Furniture Colors
                        </h3>
                        <Badge
                          variant="outline"
                          className="rounded-full px-3 py-1"
                        >
                          {changedFurnitureCount} accents changed
                        </Badge>
                      </div>
                      <div className="space-y-3">
                        {activeFurnitureLayout.map((item, index) => (
                          <section
                            key={item.id}
                            className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800/70 p-4"
                          >
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div>
                                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                                  {item.type} {index + 1}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  {item.textured
                                    ? "Use tint to shift the original texture without losing detail."
                                    : "Pick a material color for this piece."}
                                </p>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => resetFurniture(item.id)}
                                className="rounded-full text-zinc-500"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Reset
                              </Button>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl border border-zinc-200 dark:border-zinc-700 px-3 py-2 bg-zinc-50 dark:bg-zinc-950 mb-3">
                              <input
                                type="color"
                                value={item.color}
                                onChange={(e) =>
                                  updateFurnitureColor(item.id, e.target.value)
                                }
                                className="w-11 h-11 rounded-xl cursor-pointer bg-transparent"
                              />
                              <div className="flex-1">
                                <p className="text-[11px] uppercase tracking-wide text-zinc-400">
                                  Current accent
                                </p>
                                <span className="font-mono text-[11px] uppercase text-zinc-600 dark:text-zinc-300">
                                  {item.color}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              {FURNITURE_COLOR_PRESETS.map((preset) => {
                                const original = getOriginalFurniture(
                                  design,
                                  item.id,
                                );
                                const presetColor =
                                  preset.color ?? original?.color ?? item.color;
                                const isActive = item.color === presetColor;

                                return (
                                  <button
                                    key={`${item.id}-${preset.id}`}
                                    type="button"
                                    onClick={() =>
                                      updateFurnitureColor(item.id, presetColor)
                                    }
                                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                                      isActive
                                        ? "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300"
                                        : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                                    }`}
                                  >
                                    <span
                                      className="h-3.5 w-3.5 rounded-full border border-white/70"
                                      style={{ backgroundColor: presetColor }}
                                    />
                                    {preset.label}
                                    {isActive && <Check className="w-3 h-3" />}
                                  </button>
                                );
                              })}
                            </div>
                          </section>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </aside>

              <section className="flex min-h-0 flex-col bg-[radial-gradient(circle_at_top,rgba(251,146,60,0.12),transparent_35%),linear-gradient(180deg,#18181b_0%,#09090b_100%)]">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 text-white">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-white/45 font-bold">
                      Live Preview
                    </p>
                    <h3 className="text-lg font-semibold text-white">
                      3D result updates instantly
                    </h3>
                  </div>
                  <Badge className="rounded-full bg-white/10 text-white border-white/10 px-3 py-1">
                    Drag to rotate · Scroll to zoom
                  </Badge>
                </div>

                <div className="px-5 pt-4 space-y-4 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-white/45 font-bold mb-1">
                        Preview Mode
                      </p>
                      <p className="text-sm text-white/60">
                        Switch between the original design, your changes, or a
                        side-by-side comparison.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-2 flex flex-wrap gap-2">
                      {PREVIEW_MODES.map((mode) => {
                        const Icon = mode.icon;
                        const active = previewMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setPreviewMode(mode.id)}
                            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                              active
                                ? "bg-white text-zinc-950 shadow-md"
                                : "text-white/75 hover:bg-white/10"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            {mode.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-white/40 font-bold mb-2">
                        Active palette ribbon
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {paletteSwatches.map((color, index) => (
                          <span
                            key={`${color}-${index}`}
                            className="h-6 w-6 rounded-full border border-white/20 shadow-sm"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-white/40 font-bold">
                        Current focus
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {activeSectionCopy.title}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px]">
                  <div className="min-h-0 p-4 md:p-5">
                    {previewMode === "split" ? (
                      <div className="grid h-full grid-cols-1 xl:grid-cols-2 gap-4">
                        <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/20 shadow-2xl shadow-black/20">
                          <div className="border-b border-white/10 px-4 py-3 text-white/80 text-sm font-medium">
                            Original
                          </div>
                          <div className="h-[calc(100%-49px)]">
                            <ReadOnlyVisualizer
                              roomConfig={design.roomConfig}
                              rooms={originalRooms}
                              doorOpenings={design.doorOpenings}
                              furnitureLayout={originalFurnitureLayout}
                            />
                          </div>
                        </div>

                        <div className="overflow-hidden rounded-[1.5rem] border border-orange-400/30 bg-black/20 shadow-2xl shadow-black/20">
                          <div className="border-b border-orange-400/20 px-4 py-3 text-orange-100 text-sm font-medium">
                            Customized
                          </div>
                          <div className="h-[calc(100%-49px)]">
                            <ReadOnlyVisualizer
                              roomConfig={design.roomConfig}
                              rooms={activeRooms}
                              doorOpenings={design.doorOpenings}
                              furnitureLayout={activeFurnitureLayout}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/20 shadow-2xl shadow-black/20">
                        <ReadOnlyVisualizer
                          roomConfig={design.roomConfig}
                          rooms={
                            previewMode === "original"
                              ? originalRooms
                              : activeRooms
                          }
                          doorOpenings={design.doorOpenings}
                          furnitureLayout={
                            previewMode === "original"
                              ? originalFurnitureLayout
                              : activeFurnitureLayout
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="border-t lg:border-t-0 lg:border-l border-white/10 bg-black/10 p-5 text-white/90 overflow-y-auto">
                    <div className="space-y-5">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-white/45 font-bold mb-2">
                          Design Summary
                        </p>
                        <h4 className="text-xl font-semibold text-white">
                          {design.name}
                        </h4>
                        <p className="text-sm text-white/60 mt-2">
                          Keep the preview open while comparing palettes and
                          accents before checkout.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-white/40 font-bold">
                            Rooms
                          </p>
                          <p className="mt-2 text-2xl font-semibold text-white">
                            {activeRooms.length}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-white/40 font-bold">
                            Furniture
                          </p>
                          <p className="mt-2 text-2xl font-semibold text-white">
                            {activeFurnitureLayout.length}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-white/40 font-bold mb-3">
                          Checkout Impact
                        </p>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white/60">
                              Customization changes
                            </span>
                            <span className="font-semibold text-white">
                              {customizedItemsCount}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white/60">Advance today</span>
                            <span className="font-semibold text-white">
                              LKR{" "}
                              {(calculateTotal() * 0.1).toLocaleString(
                                undefined,
                                {
                                  minimumFractionDigits: 2,
                                },
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-white/40 font-bold mb-3">
                          What Changed
                        </p>
                        {customizedItemsCount === 0 ? (
                          <p className="text-sm text-white/60 leading-relaxed">
                            No changes yet. Start with a preset or switch to
                            room and furniture tabs to customize individual
                            elements.
                          </p>
                        ) : (
                          <div className="space-y-4">
                            {changedRooms.length > 0 && (
                              <div>
                                <p className="text-xs uppercase tracking-[0.16em] text-white/40 font-bold mb-2">
                                  Rooms
                                </p>
                                <div className="space-y-2">
                                  {changedRooms.slice(0, 3).map((room) => (
                                    <button
                                      key={room.id}
                                      type="button"
                                      onClick={() =>
                                        setActiveCustomizerSection("rooms")
                                      }
                                      className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left hover:bg-white/10 transition-colors"
                                    >
                                      <div className="flex items-center justify-between gap-3">
                                        <span className="text-sm text-white font-medium">
                                          {room.name}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                          <span
                                            className="h-3.5 w-3.5 rounded-full border border-white/20"
                                            style={{
                                              backgroundColor: room.floorColor,
                                            }}
                                          />
                                          <span
                                            className="h-3.5 w-3.5 rounded-full border border-white/20"
                                            style={{
                                              backgroundColor: room.wallColor,
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {changedFurniture.length > 0 && (
                              <div>
                                <p className="text-xs uppercase tracking-[0.16em] text-white/40 font-bold mb-2">
                                  Furniture
                                </p>
                                <div className="space-y-2">
                                  {changedFurniture.slice(0, 4).map((item) => (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() =>
                                        setActiveCustomizerSection("furniture")
                                      }
                                      className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left hover:bg-white/10 transition-colors"
                                    >
                                      <div className="flex items-center justify-between gap-3">
                                        <span className="text-sm text-white font-medium">
                                          {item.label}
                                        </span>
                                        <span
                                          className="h-4 w-4 rounded-full border border-white/20"
                                          style={{
                                            backgroundColor: item.color,
                                          }}
                                        />
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl border border-orange-400/20 bg-orange-500/10 p-4">
                        <p className="text-sm font-semibold text-orange-100">
                          Tip
                        </p>
                        <p className="mt-2 text-sm text-orange-50/80 leading-relaxed">
                          Start with presets, then only tweak the pieces that
                          need contrast. It keeps the palette more consistent.
                        </p>
                      </div>

                      <div className="rounded-[1.75rem] border border-white/10 bg-white/6 p-4 backdrop-blur-sm">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-white/40 font-bold mb-3">
                          Studio Actions
                        </p>
                        <div className="flex flex-col gap-3">
                          <Button
                            type="button"
                            onClick={() => setIsCustomizerOpen(false)}
                            className="w-full rounded-xl bg-white text-zinc-950 hover:bg-zinc-100 shadow-lg shadow-black/10"
                          >
                            Save And Return
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={resetCustomizations}
                            className="w-full rounded-xl text-white hover:bg-white/10 border border-white/10"
                          >
                            Reset All Customizations
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
