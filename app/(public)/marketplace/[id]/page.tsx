"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  CreditCard,
  ShoppingCart,
  Sparkles,
  Box,
  LayoutGrid,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { ReadOnlyVisualizer } from "@/components/visualizer/ReadOnlyVisualizer";
import { motion } from "framer-motion";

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

export default function GalleryDesignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const [design, setDesign] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Payhere
  const [payhereHash, setPayhereHash] = useState("");
  const [merchantId, setMerchantId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Unwrap params using React.use for Next.js 15 compatibility
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  useEffect(() => {
    fetchDesign();
  }, [id]);

  const fetchDesign = async () => {
    try {
      const res = await fetch(`/api/designs/${id}`);
      if (res.ok) {
        const data = await res.json();
        setDesign(data);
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

    setIsProcessing(true);
    const orderId = `ORD-${Date.now()}`;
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

  const cartItems = design.furnitureLayout.reduce(
    (acc: any, item: any) => {
      const existing = acc.find((i: any) => i.type === item.type);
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
    [] as { type: string; quantity: number; price: number }[],
  );

  const subtotal = cartItems.reduce(
    (sum: number, item: any) => sum + item.price * item.quantity,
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

              <div className="relative h-[400px] md:h-[500px] lg:h-[600px] rounded-2xl overflow-hidden bg-slate-900 shadow-2xl shadow-slate-900/20 ring-1 ring-zinc-200 dark:ring-zinc-800 group">
                {design?.furnitureLayout ? (
                  <ReadOnlyVisualizer
                    roomConfig={design.roomConfig}
                    rooms={design.rooms}
                    doorOpenings={design.doorOpenings}
                    furnitureLayout={design.furnitureLayout}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900 border-2 border-dashed border-slate-700 m-4 rounded-xl">
                    <div className="text-slate-500 font-medium tracking-wide">
                      Loading 3D Engine...
                    </div>
                  </div>
                )}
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
                    {design.furnitureLayout?.length} Items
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
                    <p className="text-sm text-zinc-500 max-w-[200px]">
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
                    <div className="max-h-[300px] overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-700">
                      {cartItems.map((item: any, idx: number) => (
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
                    value={`ORD-${Date.now()}`}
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
    </div>
  );
}
