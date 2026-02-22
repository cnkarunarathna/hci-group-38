"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { User as UserIcon, LogOut, Search, Heart } from "lucide-react";
import { useEffect } from "react";

export default function CustomerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (
      status === "unauthenticated" ||
      (session && session.user.role !== "customer")
    ) {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  if (status === "loading" || !session || session.user.role !== "customer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <p className="text-zinc-500">Loading customer portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                Customer Portal
              </h1>
              <p className="text-sm text-zinc-500">
                Welcome, {session.user.name}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">
                Browse Designs
              </CardTitle>
              <Search className="w-5 h-5 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <CardDescription>
                Explore room layouts and furniture configurations from top
                designers.
              </CardDescription>
              <Button 
                onClick={() => router.push("/gallery")}
                className="mt-4 w-full bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900"
              >
                Discover Designs
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">
                Saved Collections
              </CardTitle>
              <Heart className="w-5 h-5 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <CardDescription>
                View your favorite combinations and past project interactions.
              </CardDescription>
              <Button variant="outline" className="mt-4 w-full">
                View Saved
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
