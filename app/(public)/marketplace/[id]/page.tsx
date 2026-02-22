"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, CreditCard, ShoppingCart } from "lucide-react";
import { useSession } from "next-auth/react";
import { ReadOnlyVisualizer } from "@/components/visualizer/ReadOnlyVisualizer";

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
    const amount = calculateTotal().toFixed(2);

    try {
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
      <div className="min-h-screen flex items-center justify-center">
        Loading design details...
      </div>
    );
  if (!design)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Design not found
      </div>
    );

  const cartItems = design.furnitureLayout.reduce(
    (acc: any, item: any) => {
      const existing = acc.find((i: any) => i.type === item.itemId);
      if (existing) {
        existing.quantity += 1;
      } else {
        acc.push({
          type: item.itemId,
          quantity: 1,
          price: ITEM_PRICES[item.itemId] || 200,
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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => router.push("/marketplace")}
          className="mb-6 -ml-4 gap-2 text-zinc-500 hover:text-zinc-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Marketplace
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column - Design Info */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                {design.name}
              </h1>
              <p className="text-zinc-500">
                Designed by{" "}
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {design.userId?.name || "Unknown"}
                </span>
              </p>

              <Card className="flex flex-col h-[500px] lg:h-[700px] border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden bg-slate-900 rounded-xl relative group">
                {design?.roomConfig && design?.furnitureLayout ? (
                  <ReadOnlyVisualizer
                    roomConfig={design.roomConfig}
                    furnitureLayout={design.furnitureLayout}
                  />
                ) : (
                  <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-700 m-6 rounded-xl relative">
                    <div className="text-slate-500 font-medium">
                      Loading 3D Interactive Preview...
                    </div>
                  </div>
                )}
              </Card>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30">
                  <p className="text-xs text-orange-600 dark:text-orange-400 font-semibold mb-1 uppercase tracking-wider">
                    Room Size
                  </p>
                  <p className="text-lg font-medium text-orange-950 dark:text-orange-100">
                    {design.roomConfig?.width}m × {design.roomConfig?.length}m
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30">
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mb-1 uppercase tracking-wider">
                    Furnishings
                  </p>
                  <p className="text-lg font-medium text-blue-950 dark:text-blue-100">
                    {design.furnitureLayout?.length} Items Included
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Checkout */}
          <div>
            <Card className="sticky top-12 border-orange-500 shadow-xl shadow-orange-500/5">
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <ShoppingCart className="w-5 h-5 text-orange-500" />
                  <h2 className="text-xl font-bold">Purchase Advance</h2>
                </div>

                <p className="text-sm text-zinc-500 mb-6">
                  You will only be charged a reserve advance payment for this
                  custom room layout configuration.
                </p>

                <div className="space-y-4 mb-8">
                  <div className="max-h-[250px] overflow-y-auto space-y-3 pr-2 border-b border-zinc-100 pb-4">
                    {cartItems.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-zinc-700">
                            {item.type}
                          </span>
                          <span className="text-zinc-400 text-xs">
                            x{item.quantity}
                          </span>
                        </div>
                        <span className="font-mono text-zinc-600">
                          LKR {(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-sm text-zinc-500">
                      <span>Total Estimated Cost</span>
                      <span className="font-mono">
                        LKR{" "}
                        {calculateTotal().toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-orange-600 pt-3 border-t border-zinc-200">
                      <span>Advance Reserve (10%)</span>
                      <span className="font-mono">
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
                    className="w-full h-12 text-base font-semibold bg-zinc-900 hover:bg-zinc-800 text-white gap-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    {isProcessing ? "Processing..." : "Pay Advance (PayHere)"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
