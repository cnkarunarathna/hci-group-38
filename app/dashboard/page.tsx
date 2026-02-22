"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function DashboardRouteHandler() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user?.role) {
      if (session.user.role === "admin") {
        router.push("/admin");
      } else if (session.user.role === "designer") {
        router.push("/designer");
      } else if (session.user.role === "customer") {
        router.push("/customer");
      } else {
        // Fallback or unknown role
        router.push("/login?error=InvalidRole");
      }
    }
  }, [status, session, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="flex flex-col items-center gap-4 text-zinc-500">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
        <p>Redirecting to your dashboard...</p>
      </div>
    </div>
  );
}
